/**
 * Parses date strings from Google Keep into ISO format (YYYY-MM-DD).
 *
 * Handles formats:
 * - "Nov 20" or "Created Nov 20" → assumes current year, previous year if in future
 * - "Nov 20, 2023" → uses explicit year
 * - "Yesterday" → yesterday's date
 * - "9:24 AM" or "13:00" → assumes today's date
 *
 * @returns ISO date string (YYYY-MM-DD) or empty string if parsing fails
 */
export function parseKeepDate(dateText: string): string {
    if (!dateText) {
        return ''
    }

    const trimmed = dateText.trim()
    if (!trimmed) {
        return ''
    }

    // Handle "Yesterday" keyword
    if (/^(?:Created|Edited)?\s*yesterday$/i.test(trimmed)) {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        return formatISODate(yesterday)
    }

    // Try to parse dates with explicit year first (e.g., "Nov 20, 2023", "Created Nov 20, 2023")
    // Match both abbreviated and full month names
    const withYearMatch = trimmed.match(
        /(?:Created|Edited)?\s*(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2}),\s+(\d{4})/i,
    )
    if (withYearMatch) {
        const [, monthName, day, year] = withYearMatch
        const date = createDateFromParts(monthName, day, year)
        if (date) {
            return formatISODate(date)
        }
    }

    // Try to parse dates without a year (e.g., "Nov 20", "Edited Nov 20")
    // Match both abbreviated and full month names
    const withoutYearMatch = trimmed.match(
        /(?:Created|Edited)?\s*(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})/i,
    )
    if (withoutYearMatch) {
        const [, monthName, day] = withoutYearMatch
        const currentYear = new Date().getFullYear()
        let date = createDateFromParts(monthName, day, String(currentYear))

        // If the parsed date is in the future, assume the previous year
        if (date) {
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            if (date > today) {
                const previousYear = currentYear - 1
                date = createDateFromParts(monthName, day, String(previousYear))
            }
            if (date) {
                return formatISODate(date)
            }
        }
    }

    // Handle time-only format (e.g., "9:24 AM", "13:00", "Created 9:24 AM")
    // Assumes today's date
    if (/(?:Created|Edited)?\s*\d{1,2}:\d{2}(?:\s*(?:AM|PM|am|pm))?$/.test(trimmed)) {
        const today = new Date()
        return formatISODate(today)
    }

    return ''
}

/** Creates a Date object from parts. Returns null if month name is invalid or date is impossible (e.g., Feb 30). */
function createDateFromParts(monthName: string, day: string, year: string): Date | null {
    const monthMap: Record<string, number> = {
        jan: 0,
        feb: 1,
        mar: 2,
        apr: 3,
        may: 4,
        jun: 5,
        jul: 6,
        aug: 7,
        sep: 8,
        oct: 9,
        nov: 10,
        dec: 11,
    }

    const monthKey = monthName.toLowerCase().slice(0, 3)
    const month = monthMap[monthKey]
    if (!(monthKey in monthMap)) {
        return null
    }

    const dayNum = Number.parseInt(day, 10)
    const yearNum = Number.parseInt(year, 10)

    if (Number.isNaN(dayNum) || Number.isNaN(yearNum)) {
        return null
    }

    const date = new Date(yearNum, month, dayNum)

    // Validate the date (handles invalid dates like Feb 30)
    if (date.getFullYear() !== yearNum || date.getMonth() !== month || date.getDate() !== dayNum) {
        return null
    }

    return date
}

/** Formats a Date object as ISO date string (YYYY-MM-DD). */
function formatISODate(date: Date): string {
    const year = String(date.getFullYear())
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}
