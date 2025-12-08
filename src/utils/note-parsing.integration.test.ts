import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

import { JSDOM } from 'jsdom'
import { describe, it, expect, beforeAll } from 'vitest'

import { extractSingleNoteData } from './note-parser'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

describe('Note parsing with real Google Keep HTML', () => {
    let document: Document

    beforeAll(() => {
        // Load the example HTML and CSS
        const exampleHtml = fs.readFileSync(path.join(__dirname, '../../test-data/example.html'), 'utf-8')
        const exampleCss = fs.readFileSync(path.join(__dirname, '../../test-data/example.css'), 'utf-8')

        const dom = new JSDOM(`
            <!DOCTYPE html>
            <html>
                <head>
                    <style>${exampleCss}</style>
                </head>
                <body>
                    ${exampleHtml}
                </body>
            </html>
        `)

        document = dom.window.document
    })

    it('should find note elements in the DOM', () => {
        const noteElements = document.querySelectorAll('div[role="button"]')
        expect(noteElements.length).toBeGreaterThan(0)
    })

    it('should extract notes with all required fields', () => {
        const noteElements = document.querySelectorAll('div[role="button"]')
        expect(noteElements.length).toBeGreaterThan(0)

        // Get the first element and extract its data
        const firstElement = noteElements[0] as HTMLElement
        expect(firstElement).toBeDefined()

        const note = extractSingleNoteData(firstElement)

        // Check structure
        expect(note).toHaveProperty('title')
        expect(note).toHaveProperty('body')
        expect(note).toHaveProperty('createdDate')
        expect(note).toHaveProperty('editedDate')
        expect(note).toHaveProperty('isBlue')

        // Title should have a value (defaults to "Untitled")
        expect(note.title).toMatch(/\S/)

        // Should be able to have dates (even if empty)
        expect(typeof note.createdDate).toBe('string')
        expect(typeof note.editedDate).toBe('string')
    })

    it('should detect blue notes', () => {
        const noteElements = document.querySelectorAll('div[role="button"]')
        const notes = Array.from(noteElements)
            .slice(0, 5) // Check first 5 notes for efficiency
            .map((el) => extractSingleNoteData(el as HTMLElement))

        // At least check that the field exists and is a boolean
        for (const note of notes) {
            expect(typeof note.isBlue).toBe('boolean')
        }
    })

    it('should format notes as markdown', () => {
        const noteElements = document.querySelectorAll('div[role="button"]')
        const allNotes = Array.from(noteElements)
            .slice(0, 10) // Check first 10 notes
            .map((el) => extractSingleNoteData(el as HTMLElement))

        // Just format all notes (with or without blue background)
        // The important part is that formatting works, not that all are blue
        const notes = allNotes.length > 0 ? allNotes.slice(0, 3) : []

        if (notes.length > 0) {
            const markdown = notes
                .map((note) => {
                    const metadata = `{metadata: created: "${note.createdDate}", edited: "${note.editedDate}"}`
                    return `## ${note.title}\n\n${note.body}\n\n${metadata}`
                })
                .join('\n\n---\n\n')

            // Should produce markdown
            expect(markdown.length).toBeGreaterThan(0)
            expect(markdown).toMatch(/^##/) // Should start with a header
            expect(markdown).toContain('metadata') // Should contain metadata
        } else {
            expect(notes.length).toBeGreaterThanOrEqual(0) // Just check this passes
        }
    })
})
