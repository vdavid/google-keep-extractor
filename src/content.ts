import { isBlueBackgroundColor } from './utils/blue-note-detector'

/**
 * Finds all blue notes on the Google Keep page.
 *
 * Blue notes have a computed background color of rgb(40, 66, 85) (#284255).
 * Uses DOM traversal and window.getComputedStyle to avoid relying on fragile class names.
 */
export function findBlueNotes(): HTMLElement[] {
    const blueNotes: HTMLElement[] = []
    const noteContainers = document.querySelectorAll('div[role="button"]')

    for (const container of noteContainers) {
        if (!(container instanceof HTMLElement)) {
            continue
        }

        // Check if the container itself has the blue background
        const containerBg = window.getComputedStyle(container).backgroundColor
        if (isBlueBackgroundColor(containerBg)) {
            blueNotes.push(container)
            continue
        }

        // Check the first child in case the background is on a child element
        const firstChild = container.firstElementChild
        if (firstChild instanceof HTMLElement) {
            const childBg = window.getComputedStyle(firstChild).backgroundColor
            if (isBlueBackgroundColor(childBg)) {
                blueNotes.push(container)
            }
        }
    }

    // eslint-disable-next-line no-console
    console.log(`Found ${String(blueNotes.length)} blue notes`)

    return blueNotes
}
