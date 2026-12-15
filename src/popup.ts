/**
 * Popup script for the Google Keep to Markdown extension.
 * Manages color selection UI and note scraping.
 */

import './styles.css'
import { loadSelectedColors, saveSelectedColors } from './utils/color-storage'

interface ScrapeResponse {
    success: boolean
    notesCount?: number
    markdown?: string
    error?: string
}

interface PreviewResponse {
    success: boolean
    notesCount?: number
    error?: string
}

const exportButton = document.getElementById('export-button') as HTMLButtonElement | null
const previewText = document.getElementById('preview-text') as HTMLDivElement | null
const noSelectionNote = document.getElementById('no-selection-note') as HTMLDivElement | null
const colorButtons = document.querySelectorAll('.color-button')
const mainContent = document.getElementById('main-content') as HTMLDivElement | null
const wrongPageDiv = document.getElementById('wrong-page') as HTMLDivElement | null

let selectedColors: string[] = []

/**
 * Toggles a color's selection state.
 */
function toggleColor(colorName: string): void {
    const index = selectedColors.indexOf(colorName)
    if (index > -1) {
        selectedColors.splice(index, 1)
    } else {
        selectedColors.push(colorName)
    }

    // Save to storage and update UI
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    saveSelectedColors(selectedColors).then(() => {
        updateColorButtons()
        // eslint-disable-next-line @typescript-eslint/no-floating-promises
        updatePreviewCount()
    })
}

/**
 * Updates the visual state of all color buttons.
 */
function updateColorButtons(): void {
    colorButtons.forEach((button) => {
        const colorName = button.getAttribute('data-color')
        const isSelected = selectedColors.includes(colorName || '')
        button.setAttribute('data-selected', String(isSelected))
    })

    // Show or hide the "no selection" note
    if (noSelectionNote) {
        noSelectionNote.style.display = selectedColors.length === 0 ? 'block' : 'none'
    }
}

/**
 * Updates the preview count of matching notes.
 */
async function updatePreviewCount(): Promise<void> {
    try {
        const tab = await chrome.tabs.query({ active: true, currentWindow: true })
        const activeTabId = tab[0]?.id

        if (!activeTabId) return

        const response = (await chrome.tabs.sendMessage(activeTabId, {
            action: 'count_notes',
            selectedColors,
        })) as unknown as PreviewResponse

        if (response.success) {
            const count = response.notesCount ?? 0
            const plural = count === 1 ? 'note' : 'notes'
            if (previewText) {
                previewText.textContent = `${String(count)} ${plural} found`
            }
        }
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Error updating preview count:', error)
    }
}

/**
 * Checks if the current tab is keep.google.com.
 */
async function isKeepPage(): Promise<boolean> {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
    const url = tabs[0]?.url
    return url?.includes('keep.google.com') ?? false
}

/**
 * Shows or hides the appropriate content based on the current page.
 */
function updatePageContent(isKeep: boolean): void {
    if (mainContent) {
        mainContent.style.display = isKeep ? 'block' : 'none'
    }
    if (wrongPageDiv) {
        wrongPageDiv.style.display = isKeep ? 'none' : 'block'
    }
}

/**
 * Initializes the popup by loading saved color selection and attaching event listeners.
 */
async function initialize(): Promise<void> {
    // Check if we're on keep.google.com
    const onKeepPage = await isKeepPage()
    updatePageContent(onKeepPage)

    if (!onKeepPage) return

    // Load selected colors from storage
    selectedColors = await loadSelectedColors()

    // Attach click handlers to color buttons
    colorButtons.forEach((button) => {
        const colorName = button.getAttribute('data-color')
        button.addEventListener('click', () => {
            if (colorName) {
                toggleColor(colorName)
            }
        })
    })

    // Update button states
    updateColorButtons()

    // Update preview count
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    updatePreviewCount()

    // Set up scroll listener on the Keep page
    try {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
        if (tabs[0]?.id) {
            chrome.tabs.sendMessage(tabs[0].id, { action: 'setup_scroll_listener' }).catch(() => {
                // Ignore errors if content script isn't ready
            })
        }
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Error setting up scroll listener:', error)
    }
}

/**
 * Handles the export button click.
 */
async function handleExport(): Promise<void> {
    const tab = await chrome.tabs.query({ active: true, currentWindow: true })
    const activeTabId = tab[0]?.id

    if (!activeTabId) {
        alert('Unable to determine active tab')
        return
    }

    try {
        const response = (await chrome.tabs.sendMessage(activeTabId, {
            action: 'scrape_notes',
            selectedColors,
        })) as unknown as ScrapeResponse

        if (response.success) {
            try {
                await navigator.clipboard.writeText(response.markdown ?? '')
            } catch (error) {
                // eslint-disable-next-line no-console
                console.error('Error writing to clipboard:', error)
                alert(`Couldn't write to the clipboard: ${error instanceof Error ? error.message : String(error)}`)
                return
            }
            const count = response.notesCount ?? 0
            const plural = count === 1 ? 'note' : 'notes'
            alert(`${String(count)} ${plural} copied to clipboard!`)
        } else {
            const error = response.error ?? 'Unknown error'
            alert(`Error: ${error}`)
        }
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Error sending message to content script:', error)

        alert('Could not communicate with the page. Make sure you are on keep.google.com')
    }
}

// Initialize on load
initialize().catch((error: unknown) => {
    // eslint-disable-next-line no-console
    console.error('Popup initialization error:', error)
})

// Export button handler
if (exportButton) {
    // eslint-disable-next-line @typescript-eslint/no-misused-promises
    exportButton.addEventListener('click', handleExport)
}

// Listen for scroll events from the Keep page to update preview count (debounced)
let scrollTimeout: NodeJS.Timeout

chrome.runtime.onMessage.addListener((request: { action?: string }) => {
    if (request.action === 'page_scrolled') {
        clearTimeout(scrollTimeout)
        scrollTimeout = setTimeout(() => {
            // eslint-disable-next-line @typescript-eslint/no-floating-promises
            updatePreviewCount()
        }, 300)
    }
})
