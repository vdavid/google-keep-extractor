/**
 * Multi-color note detection for Google Keep.
 *
 * Finds notes by matching against one or more selected colors.
 * Falls back to default color for unmatched backgrounds.
 */

import { KEEP_COLORS, getDefaultColor, isMatchingColor, getColorByName, type KeepColor } from './colors'

export type { KeepColor }

/**
 * Detects the Keep color of a note element.
 *
 * Checks the element, its first child, and parent elements for matching colors.
 * Returns the default color if no match is found.
 */
export function detectNoteColor(element: HTMLElement): KeepColor {
    const win = element.ownerDocument.defaultView || window

    // Check the container itself
    const containerBg = win.getComputedStyle(element).backgroundColor
    const containerColor = findMatchingColor(containerBg)
    if (containerColor) return containerColor

    // Check the first child
    const firstChild = element.firstElementChild
    if (firstChild instanceof HTMLElement) {
        const childBg = win.getComputedStyle(firstChild).backgroundColor
        const childColor = findMatchingColor(childBg)
        if (childColor) return childColor
    }

    // Check the parent element
    const parent = element.parentElement
    if (parent instanceof HTMLElement) {
        const parentBg = win.getComputedStyle(parent).backgroundColor
        const parentColor = findMatchingColor(parentBg)
        if (parentColor) return parentColor

        // Check the parent's parent (nested wrapper case)
        const grandparent = parent.parentElement
        if (grandparent instanceof HTMLElement) {
            const grandparentBg = win.getComputedStyle(grandparent).backgroundColor
            const grandparentColor = findMatchingColor(grandparentBg)
            if (grandparentColor) return grandparentColor
        }
    }

    return getDefaultColor()
}

/**
 * Finds the first Keep color that matches a background color.
 */
function findMatchingColor(bgColor: string | null): KeepColor | null {
    if (!bgColor) return null

    for (const color of KEEP_COLORS) {
        if (isMatchingColor(bgColor, color)) {
            return color
        }
    }

    return null
}

export function findNotesByColors(selectedColorNames: string[]): HTMLElement[] {
    const matchingNotes: HTMLElement[] = []

    // If no colors selected, return all notes
    const shouldFilterByColor = selectedColorNames.length > 0
    const selectedColors = shouldFilterByColor ? selectedColorNames.map((name) => getColorByName(name)) : []

    // Look for all elements with role="textbox" (these are note titles)
    const titleElements = document.querySelectorAll('[role="textbox"]')

    for (const titleEl of titleElements) {
        // Find the note container by walking up the DOM
        let container = titleEl.parentElement
        while (container) {
            // Check if this container has the note's metadata (with date info)
            const metadata = container.querySelector('[data-tooltip-text*="Created"], [data-tooltip-text*="Edited"]')
            if (metadata) {
                // This is a note container
                if (container instanceof HTMLElement) {
                    // If no color filtering, include all notes
                    if (!shouldFilterByColor) {
                        matchingNotes.push(container)
                    } else {
                        // Otherwise, only include notes matching selected colors
                        const noteColor = detectNoteColor(container)
                        const isSelected = selectedColors.some((color) => color.name === noteColor.name)
                        if (isSelected) {
                            matchingNotes.push(container)
                        }
                    }
                }
                break
            }
            container = container.parentElement
        }
    }

    return matchingNotes
}
