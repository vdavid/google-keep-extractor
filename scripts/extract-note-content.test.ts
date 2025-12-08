import fs from 'fs'
import path from 'path'
import { JSDOM } from 'jsdom'
import { describe, it } from 'vitest'
import { extractSingleNoteData } from '../src/utils/note-parser'

describe('extract note content for PII review', () => {
    it('should generate temp.md with all note contents', () => {
        const htmlPath = path.join(process.cwd(), 'test-data', 'example.html')
        const cssPath = path.join(process.cwd(), 'test-data', 'example.css')
        const outputPath = path.join(process.cwd(), 'temp.md')

        // Skip if test data doesn't exist
        if (!fs.existsSync(htmlPath) || !fs.existsSync(cssPath)) {
            console.warn('Skipping: test-data files not found')
            return
        }

        let htmlContent: string
        let cssContent: string

        try {
            htmlContent = fs.readFileSync(htmlPath, 'utf-8')
            cssContent = fs.readFileSync(cssPath, 'utf-8')
        } catch (error) {
            console.error('Error reading files:', error)
            throw error
        }

        const dom = new JSDOM(htmlContent, {
            url: 'https://keep.google.com',
            resources: undefined,
            runScripts: undefined,
            pretendToBeVisual: true,
        })

        const style = dom.window.document.createElement('style')
        style.textContent = cssContent
        dom.window.document.head.appendChild(style)

        // Find all note containers using the same logic as the app
        const pinButtons = dom.window.document.querySelectorAll('div[role="button"][data-tooltip-text="Pin note"]')
        const noteContainers = Array.from(pinButtons)
            .map((button) => button.parentElement?.parentElement)
            .filter((parent): parent is HTMLElement => parent !== null)

        // Extract content from each note using the actual parsing logic
        const output: string[] = []
        output.push('# Note Contents\n')

        noteContainers.forEach((container, index) => {
            const noteNum = index + 1
            const note = extractSingleNoteData(container)

            output.push(`## Note ${noteNum}: ${note.title}\n`)
            if (note.body.trim()) {
                output.push(note.body)
            }
            output.push('')
        })

        fs.writeFileSync(outputPath, output.join('\n'), 'utf-8')
        // eslint-disable-next-line no-console
        console.log(`✓ Extracted ${noteContainers.length} notes to temp.md`)
        // eslint-disable-next-line no-console
        console.log('  Review temp.md and tell me which note numbers to delete')
    })
})
