import { findNotesByColors } from './utils/multi-color-detector'
import { extractSingleNoteData, type KeepNote } from './utils/note-parser'

let scrollListenerAttached = false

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
 * Sets up a scroll event listener that notifies the popup.
 */
function setupScrollListener(): void {
    if (scrollListenerAttached) return

    let scrollTimeout: NodeJS.Timeout
    window.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout)
        scrollTimeout = setTimeout(() => {
            // Send scroll event to popup
            chrome.runtime.sendMessage({ action: 'page_scrolled' }).catch(() => {
                // Ignore if popup isn't open
            })
        }, 300)
    })

    scrollListenerAttached = true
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
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    document.execCommand('copy')
    document.body.removeChild(textarea)
}

/**
 * Listens for messages from the popup and handles note scraping or counting.
 */
chrome.runtime.onMessage.addListener(
    (
        request: { action: string; selectedColors?: string[] },
        _sender: chrome.runtime.MessageSender,
        sendResponse: (response: { success: boolean; notesCount?: number; error?: string }) => void,
    ) => {
        // eslint-disable-next-line no-console
        console.log('Content script received message:', request)

        if (request.action === 'setup_scroll_listener') {
            setupScrollListener()
            sendResponse({ success: true })
        } else if (request.action === 'scrape_notes') {
            try {
                const selectedColors = request.selectedColors ?? ['Storm']
                const noteElements = findNotesByColors(selectedColors)
                const notes: KeepNote[] = noteElements.map((el) => extractSingleNoteData(el))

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
        } else if (request.action === 'count_notes') {
            try {
                const selectedColors = request.selectedColors ?? ['Storm']
                const noteElements = findNotesByColors(selectedColors)

                sendResponse({
                    success: true,
                    notesCount: noteElements.length,
                })
            } catch (error) {
                // eslint-disable-next-line no-console
                console.error('Error counting notes:', error)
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
