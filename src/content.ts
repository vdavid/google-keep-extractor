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
 * Listens for messages from the popup and handles note scraping or counting.
 * Scraping returns the Markdown; the popup writes it to the clipboard, because the Keep page has
 * no focus or user gesture while the popup is open, so Chrome refuses a copy from here.
 */
chrome.runtime.onMessage.addListener(
    (
        request: { action: string; selectedColors?: string[] },
        _sender: chrome.runtime.MessageSender,
        sendResponse: (response: { success: boolean; notesCount?: number; markdown?: string; error?: string }) => void,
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

                sendResponse({
                    success: true,
                    notesCount: notes.length,
                    markdown: formatNotesAsMarkdown(notes),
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
