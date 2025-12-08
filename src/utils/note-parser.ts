import TurndownService from 'turndown'

import { isBlueBackgroundColor } from './blue-note-detector'
import { parseKeepDate } from './date-parser'

/**
 * Represents a parsed Google Keep note.
 */
export interface KeepNote {
    /** Defaults to "Untitled" if empty */
    title: string
    /** Markdown formatted body content */
    body: string
    /** ISO format (YYYY-MM-DD) */
    createdDate: string
    /** ISO format (YYYY-MM-DD) */
    editedDate: string
    /** Whether the note has a blue background (#284255) */
    isBlue: boolean
}

const turndownService = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
    bulletListMarker: '-',
})

export function extractNoteData(document: Document): KeepNote[] {
    const pinButtons = document.querySelectorAll('div[role="button"][data-tooltip-text="Pin note"]')

    return Array.from(pinButtons)
        .map((button) => button.parentElement?.parentElement)
        .filter((parent): parent is HTMLElement => parent !== null)
        .map((note) => extractSingleNoteData(note))
}

/**
 * Extracts note data from a Google Keep note element.
 *
 * Uses semantic selectors (role attributes) rather than class names
 * to avoid breaking when Google Keep updates their CSS.
 */
export function extractSingleNoteData(element: HTMLElement): KeepNote {
    const titleElement = element.querySelector('[role="textbox"]')
    const title = titleElement ? (titleElement.textContent || '').trim() : ''

    const bodyMarkdown = extractBodyToMarkdown(element)
    const { createdDate, editedDate } = extractDates(element)
    const isBlue = detectBlueNote(element)

    return {
        title: title || 'Untitled',
        body: bodyMarkdown,
        createdDate,
        editedDate,
        isBlue,
    }
}

/** Checks if an element is metadata or a UI button that should be removed from the note body. */
function isMetadataElement(el: Element): boolean {
    const tooltip = el.getAttribute('data-tooltip-text') || ''
    const ariaLabel = el.getAttribute('aria-label') || ''
    const text = el.textContent || ''
    const role = el.getAttribute('role')

    const metadataKeywords = ['Created', 'Edited', 'Pin', 'Remove', 'Delete']
    const hasMetadataKeyword =
        metadataKeywords.some((keyword) => tooltip.includes(keyword) || ariaLabel.includes(keyword)) ||
        /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i.test(text)

    const isButton = role === 'button' && !!(tooltip || ariaLabel)

    return hasMetadataKeyword || isButton
}

function extractBodyToMarkdown(element: HTMLElement): string {
    // Clone the element to avoid modifying the original
    const clone = element.cloneNode(true) as HTMLElement

    // Remove title element
    const titleElement = clone.querySelector('[role="textbox"]')
    if (titleElement) {
        titleElement.remove()
    }

    // Remove buttons that have no accessibility labels - these are UI chrome (Close, toolbar buttons)
    // Buttons with tooltips or aria-labels are kept because they're accessible
    const allButtons = clone.querySelectorAll('[role="button"]')
    for (const btn of allButtons) {
        const tooltip = btn.getAttribute('data-tooltip-text')
        const label = btn.getAttribute('aria-label')
        if (!tooltip && !label) {
            btn.remove()
        }
    }

    // Remove metadata elements (date information and buttons with tooltips/labels)
    const allElements = clone.querySelectorAll('[data-tooltip-text], [aria-label]')
    for (const el of allElements) {
        const tooltip = el.getAttribute('data-tooltip-text') || ''
        const ariaLabel = el.getAttribute('aria-label') || ''
        const text = el.textContent || ''

        const metadataKeywords = ['Created', 'Edited', 'Pin', 'Remove', 'Delete']
        const hasMetadataKeyword =
            metadataKeywords.some((keyword) => tooltip.includes(keyword) || ariaLabel.includes(keyword)) ||
            /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i.test(text)

        if (hasMetadataKeyword) {
            el.remove()
        }
    }

    // Convert remaining HTML to Markdown
    const markdown = turndownService.turndown(clone.innerHTML)
    return markdown.trim()
}

/** Finds date text in an element's attributes. */
function extractDateTextFromElement(el: Element, type: 'Created' | 'Edited'): string {
    const tooltip = el.getAttribute('data-tooltip-text') || ''
    const ariaLabel = el.getAttribute('aria-label') || ''
    const text = el.textContent || ''

    if (tooltip.includes(type)) {
        return tooltip
    }
    if (ariaLabel.includes(type)) {
        return ariaLabel
    }
    if (text.includes(type)) {
        return text
    }
    return ''
}

/** Extracts created and edited dates from a collection of elements. */
function processDateElements(
    elements: NodeListOf<Element>,
    currentDates: { createdDate: string; editedDate: string },
): { createdDate: string; editedDate: string } {
    let { createdDate, editedDate } = currentDates

    for (const el of elements) {
        const createdText = extractDateTextFromElement(el, 'Created')
        if (createdText && !createdDate) {
            createdDate = parseKeepDate(createdText)
        }

        const editedText = extractDateTextFromElement(el, 'Edited')
        if (editedText && !editedDate) {
            editedDate = parseKeepDate(editedText)
        }
    }

    return { createdDate, editedDate }
}

/** Extracts created and edited dates from a note container element. */
function extractDates(element: HTMLElement): {
    createdDate: string
    editedDate: string
} {
    let dates = { createdDate: '', editedDate: '' }

    // Look for data-tooltip-text attributes
    const tooltipElements = element.querySelectorAll('[data-tooltip-text]')
    dates = processDateElements(tooltipElements, dates)

    // Also check aria-label attributes
    const ariaLabelElements = element.querySelectorAll('[aria-label]')
    dates = processDateElements(ariaLabelElements, dates)

    // If we found a date but couldn't determine if it's created or edited,
    // use it for both (common case where only one date is shown)
    if (dates.createdDate && !dates.editedDate) {
        dates.editedDate = dates.createdDate
    } else if (dates.editedDate && !dates.createdDate) {
        dates.createdDate = dates.editedDate
    }

    return {
        createdDate: dates.createdDate || '',
        editedDate: dates.editedDate || '',
    }
}

/** Detects if a note has a blue background. */
function detectBlueNote(element: HTMLElement): boolean {
    // Get the window object that owns this element (works in both browser and JSDOM)
    const win = element.ownerDocument.defaultView || window

    // Check if the container itself has the blue background
    const containerBg = win.getComputedStyle(element).backgroundColor
    if (isBlueBackgroundColor(containerBg)) {
        return true
    }

    // Check the first child in case the background is on a child element
    const firstChild = element.firstElementChild
    if (firstChild instanceof HTMLElement) {
        const childBg = win.getComputedStyle(firstChild).backgroundColor
        if (isBlueBackgroundColor(childBg)) {
            return true
        }
    }

    // Check the parent element (in case the background is on the wrapper)
    const parent = element.parentElement
    if (parent instanceof HTMLElement) {
        const parentBg = win.getComputedStyle(parent).backgroundColor
        if (isBlueBackgroundColor(parentBg)) {
            return true
        }

        // Check the parent's parent as well (nested wrapper case)
        const grandparent = parent.parentElement
        if (grandparent instanceof HTMLElement) {
            const grandparentBg = win.getComputedStyle(grandparent).backgroundColor
            if (isBlueBackgroundColor(grandparentBg)) {
                return true
            }
        }
    }

    return false
}
