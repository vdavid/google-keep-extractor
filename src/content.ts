import { extractSingleNoteData, type KeepNote } from './utils/note-parser'

/**
 * Finds all blue notes on the Google Keep page.
 *
 * Blue notes have a computed background color of rgb(40, 66, 85) (#284255).
 * Uses DOM traversal and window.getComputedStyle to avoid relying on fragile class names.
 *
 * Strategy: Find elements that contain both a textbox (title) and metadata (dates).
 * This avoids selecting UI buttons that also have role="button".
 */
export function findBlueNotes(): HTMLElement[] {
    const blueNotes: HTMLElement[] = []

    // Look for all elements with role="textbox" (these are note titles)
    const titleElements = document.querySelectorAll('[role="textbox"]')

    // eslint-disable-next-line no-console
    console.log(`Total textbox elements: ${titleElements.length}`)

    for (const titleEl of titleElements) {
        // Find the note container by walking up the DOM
        let container = titleEl.parentElement
        while (container) {
            // Check if this container has the note's metadata (with date info)
            const metadata = container.querySelector('[data-tooltip-text*="Created"], [data-tooltip-text*="Edited"]')
            if (metadata) {
                // This is a note container
                if (container instanceof HTMLElement) {
                    const note = extractSingleNoteData(container)

                    // eslint-disable-next-line no-console
                    console.log('Found note:', {
                        title: note.title.substring(0, 30),
                        isBlue: note.isBlue,
                        hasContent: note.body.length > 0,
                    })

                    if (note.isBlue) {
                        blueNotes.push(container)
                    }
                }
                break
            }
            container = container.parentElement
        }
    }

    // eslint-disable-next-line no-console
    console.log(`Found ${String(blueNotes.length)} blue notes`)

    return blueNotes
}

/**
 * Formats notes as markdown with metadata.
 */
function formatNotesAsMarkdown(notes: KeepNote[]): string {
    return notes
        .map((note) => {
            const metadata = `{metadata: created: "${note.createdDate}", edited: "${note.editedDate}"}`
            return `## ${note.title}\n\n${note.body}\n\n${metadata}`
        })
        .join('\n\n---\n\n')
}

/**
 * Copies text to clipboard using a temporary textarea.
 * Works around content script clipboard restrictions.
 */
function copyToClipboard(text: string): void {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
}

/**
 * Listens for messages from the popup and handles note scraping.
 */
chrome.runtime.onMessage.addListener(
    (
        request: { action: string },
        _sender: chrome.runtime.MessageSender,
        sendResponse: (response: { success: boolean; notesCount?: number; error?: string }) => void,
    ) => {
        // eslint-disable-next-line no-console
        console.log('Content script received message:', request)

        if (request.action === 'scrape_notes') {
            try {
                const blueNoteElements = findBlueNotes()
                const notes: KeepNote[] = blueNoteElements.map((el) => extractSingleNoteData(el))

                const markdown = formatNotesAsMarkdown(notes)

                // eslint-disable-next-line no-console
                console.log('Copying to clipboard:', markdown.length, 'characters')

                copyToClipboard(markdown)

                // eslint-disable-next-line no-console
                console.log('Successfully copied to clipboard')
                sendResponse({
                    success: true,
                    notesCount: notes.length,
                })
            } catch (error) {
                // eslint-disable-next-line no-console
                console.error('Error scraping notes:', error)
                sendResponse({
                    success: false,
                    error: error instanceof Error ? error.message : 'Unknown error',
                })
            }
        } else {
            // eslint-disable-next-line no-console
            console.warn('Unknown action:', request.action)
        }

        // Return true to indicate async response
        return true
    },
)
