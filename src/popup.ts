/**
 * Popup script for the Google Keep to Markdown extension.
 * Sends a message to the content script to scrape blue notes.
 */

interface ScrapeResponse {
    success: boolean
    notesCount?: number
    error?: string
}

const exportButton = document.getElementById('export-button') as HTMLButtonElement | null

if (exportButton) {
    // eslint-disable-next-line @typescript-eslint/no-misused-promises
    exportButton.addEventListener('click', async () => {
        const tab = await chrome.tabs.query({ active: true, currentWindow: true })
        const activeTabId = tab[0]?.id

        if (!activeTabId) {
            alert('Unable to determine active tab')
            return
        }

        try {
            const response = (await chrome.tabs.sendMessage(activeTabId, {
                action: 'scrape_notes',
            })) as unknown as ScrapeResponse

            if (response.success) {
                const count = response.notesCount ?? 0
                alert(`${String(count)} blue notes copied to clipboard!`)
            } else {
                const error = response.error ?? 'Unknown error'
                alert(`Error: ${error}`)
            }
        } catch (error) {
            // eslint-disable-next-line no-console
            console.error('Error sending message to content script:', error)

            alert('Could not communicate with the page. Make sure you are on keep.google.com')
        }
    })
}
