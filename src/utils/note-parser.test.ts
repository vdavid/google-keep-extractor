import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { JSDOM } from 'jsdom'
import { describe, expect, it } from 'vitest'

import { extractSingleNoteData } from './note-parser'

/** Checks if a background color matches Google Keep blue (#284255). */
function isBlueBackgroundColor(bgColor: string | null): boolean {
    return bgColor ? bgColor.includes('40') && bgColor.includes('66') && bgColor.includes('85') : false
}

/** Loads and parses a note from an HTML fixture file. Returns null if file is not found. */
function loadAndParseNote(htmlPath: string): ReturnType<typeof extractSingleNoteData> | null {
    let htmlContent: string

    try {
        htmlContent = readFileSync(htmlPath, 'utf-8')
    } catch (error) {
        // eslint-disable-next-line no-console
        console.warn('Skipping fixture test - file not found:', error)
        return null
    }

    const dom = new JSDOM(htmlContent, {
        url: 'https://keep.google.com',
        resources: undefined,
        runScripts: undefined,
    })

    const noteButton = dom.window.document.querySelector(
        'div[role="button"][data-tooltip-text="Pin note"]',
    ) as HTMLElement
    expect(noteButton).toBeDefined()

    const noteContainer = noteButton.parentElement as HTMLElement
    expect(noteContainer).toBeDefined()

    return extractSingleNoteData(noteContainer)
}

describe('extractNoteData', () => {
    it('extracts title from role="textbox" element', () => {
        const html = `
            <div role="button">
                <div role="textbox">My Note Title</div>
                <div>Some body content</div>
            </div>
        `
        const dom = new JSDOM(html)
        const element = dom.window.document.querySelector('[role="button"]') as HTMLElement

        const result = extractSingleNoteData(element)

        expect(result.title).toBe('My Note Title')
    })

    it('defaults to "Untitled" when title is empty', () => {
        const html = `
            <div role="button">
                <div role="textbox"></div>
                <div>Some body content</div>
            </div>
        `
        const dom = new JSDOM(html)
        const element = dom.window.document.querySelector('[role="button"]') as HTMLElement

        const result = extractSingleNoteData(element)

        expect(result.title).toBe('Untitled')
    })

    it('extracts body content and converts to Markdown', () => {
        const html = `
            <div role="button">
                <div role="textbox">Title</div>
                <div>
                    <a href="https://example.com">Link text</a>
                    <p>Some paragraph text</p>
                </div>
            </div>
        `
        const dom = new JSDOM(html)
        const element = dom.window.document.querySelector('[role="button"]') as HTMLElement

        const result = extractSingleNoteData(element)

        expect(result.body).toContain('Link text')
        expect(result.body).toContain('example.com')
        expect(result.body).toContain('Some paragraph text')
    })

    it('extracts created date from data-tooltip-text', () => {
        const html = `
            <div role="button">
                <div role="textbox">Title</div>
                <div>Body</div>
                <div data-tooltip-text="Created Nov 20, 2023">Nov 20</div>
            </div>
        `
        const dom = new JSDOM(html)
        const element = dom.window.document.querySelector('[role="button"]') as HTMLElement

        const result = extractSingleNoteData(element)

        expect(result.createdDate).toBe('2023-11-20')
    })

    it('extracts edited date from data-tooltip-text', () => {
        const html = `
            <div role="button">
                <div role="textbox">Title</div>
                <div>Body</div>
                <div data-tooltip-text="Edited Jan 15, 2024">Jan 15</div>
            </div>
        `
        const dom = new JSDOM(html)
        const element = dom.window.document.querySelector('[role="button"]') as HTMLElement

        const result = extractSingleNoteData(element)

        expect(result.editedDate).toBe('2024-01-15')
    })

    it('extracts dates from aria-label', () => {
        const html = `
            <div role="button">
                <div role="textbox">Title</div>
                <div>Body</div>
                <div aria-label="Created Nov 20, 2023">Nov 20</div>
            </div>
        `
        const dom = new JSDOM(html)
        const element = dom.window.document.querySelector('[role="button"]') as HTMLElement

        const result = extractSingleNoteData(element)

        expect(result.createdDate).toBe('2023-11-20')
    })

    it('handles both created and edited dates', () => {
        const html = `
            <div role="button">
                <div role="textbox">Title</div>
                <div>Body</div>
                <div data-tooltip-text="Created Nov 20, 2023">Created</div>
                <div data-tooltip-text="Edited Dec 1, 2023">Edited</div>
            </div>
        `
        const dom = new JSDOM(html)
        const element = dom.window.document.querySelector('[role="button"]') as HTMLElement

        const result = extractSingleNoteData(element)

        expect(result.createdDate).toBe('2023-11-20')
        expect(result.editedDate).toBe('2023-12-01')
    })

    it('uses same date for both created and edited if only one is found', () => {
        const html = `
            <div role="button">
                <div role="textbox">Title</div>
                <div>Body</div>
                <div data-tooltip-text="Created Nov 20, 2023">Nov 20</div>
            </div>
        `
        const dom = new JSDOM(html)
        const element = dom.window.document.querySelector('[role="button"]') as HTMLElement

        const result = extractSingleNoteData(element)

        expect(result.createdDate).toBe('2023-11-20')
        expect(result.editedDate).toBe('2023-11-20')
    })

    it('removes title and metadata from body content', () => {
        const html = `
            <div role="button">
                <div role="textbox">Title</div>
                <div>Body paragraph 1</div>
                <div>Body paragraph 2</div>
                <div data-tooltip-text="Created Nov 20, 2023">Nov 20</div>
            </div>
        `
        const dom = new JSDOM(html)
        const element = dom.window.document.querySelector('[role="button"]') as HTMLElement

        const result = extractSingleNoteData(element)

        expect(result.body).toContain('Body paragraph 1')
        expect(result.body).toContain('Body paragraph 2')
        expect(result.body).not.toContain('Title')
        expect(result.body).not.toContain('Nov 20')
    })

    it('handles complex note structure with links and formatting', () => {
        const html = `
            <div role="button">
                <div role="textbox">My Note</div>
                <div>
                    <p>Check out this <a href="https://example.com">link</a>.</p>
                    <p><strong>Bold text</strong> and <em>italic text</em>.</p>
                </div>
                <div data-tooltip-text="Created Nov 20, 2023">Nov 20</div>
            </div>
        `
        const dom = new JSDOM(html)
        const element = dom.window.document.querySelector('[role="button"]') as HTMLElement

        const result = extractSingleNoteData(element)

        expect(result.title).toBe('My Note')
        expect(result.body).toContain('link')
        expect(result.body).toContain('example.com')
        expect(result.createdDate).toBe('2023-11-20')
    })

    describe('with HTML fixtures', () => {
        it('parses note from example-single-note.html', () => {
            const htmlPath = join(process.cwd(), 'data', 'example-single-note.html')
            const result = loadAndParseNote(htmlPath)

            if (!result) {
                return
            }

            expect(result).toBeDefined()
            expect(result.title).toBe('Untitled')
            expect(result.createdDate).toBe('2025-11-23')
            expect(result.editedDate).toBe('2025-11-23')
            expect(result.body).toContain('https://www.smithsonianmag.com')
            expect(result.body).toContain('Van Halen')
            expect(result.body).toContain('6/10')
        })

        it('parses note from example-single-note2.html', () => {
            const htmlPath = join(process.cwd(), 'data', 'example-single-note2.html')
            const result = loadAndParseNote(htmlPath)

            if (!result) {
                return
            }

            expect(result).toBeDefined()
            expect(result.title).toBe('HomeBox')
            expect(result.createdDate).toBe('2025-11-19')
            expect(result.editedDate).toBe('2025-11-19')
            expect(result.body).toContain('HomeBox')
            expect(result.body).toContain('https://share.google/I6zl2YntygiwUmkXx')
            expect(result.body).toContain('Try for home org')
        })
    })

    describe('with example.html fixture', () => {
        it('counts all notes and blue notes in example.html', { timeout: 120000 }, () => {
            const htmlPath = join(process.cwd(), 'data', 'example.html')
            const cssPath = join(process.cwd(), 'data', 'example.css')

            let htmlContent: string
            let cssContent: string

            try {
                htmlContent = readFileSync(htmlPath, 'utf-8')
                cssContent = readFileSync(cssPath, 'utf-8')
            } catch (error) {
                // Skip test if fixture files don't exist
                // eslint-disable-next-line no-console
                console.warn('Skipping fixture test - files not found:', error)
                return
            }

            // Create JSDOM without external resources to avoid hanging
            const dom = new JSDOM(htmlContent, {
                url: 'https://keep.google.com',
                resources: undefined,
                runScripts: undefined,
                pretendToBeVisual: true,
            })

            // Inject CSS into the document
            const style = dom.window.document.createElement('style')
            style.textContent = cssContent
            dom.window.document.head.appendChild(style)

            // Find all note containers (parent of pin button)
            const pinButtons = dom.window.document.querySelectorAll('div[role="button"][data-tooltip-text="Pin note"]')

            // eslint-disable-next-line no-console
            console.log(`Found ${String(pinButtons.length)} notes`)

            // Get parent containers
            const noteContainers = Array.from(pinButtons)
                .map((button) => button.parentElement)
                .filter((parent): parent is HTMLElement => parent !== null)

            expect(noteContainers.length).toBeGreaterThan(0)

            // Count blue notes by checking the background color of parent's parent
            let blueCount = 0
            for (const container of noteContainers) {
                const noteWrapper = container.parentElement
                if (noteWrapper) {
                    const computedStyle = dom.window.getComputedStyle(noteWrapper)
                    if (isBlueBackgroundColor(computedStyle.backgroundColor)) {
                        blueCount++
                    }
                }
            }

            expect(noteContainers.length).toBe(85)
            expect(blueCount).toBe(44)
        })
    })
})
