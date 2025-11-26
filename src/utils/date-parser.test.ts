import { describe, expect, it } from 'vitest'

import { parseKeepDate } from './date-parser'

describe('parseKeepDate', () => {
    it('parses date with explicit year', () => {
        expect(parseKeepDate('Nov 20, 2023')).toBe('2023-11-20')
        expect(parseKeepDate('Jan 1, 2024')).toBe('2024-01-01')
        expect(parseKeepDate('Dec 31, 2022')).toBe('2022-12-31')
    })

    it('parses date without year (current year)', () => {
        const currentYear = new Date().getFullYear()
        const result = parseKeepDate('Nov 20')
        const expected = `${String(currentYear)}-11-20`
        expect(result).toBe(expected)
    })

    it('handles missing year for future dates (assumes previous year)', () => {
        // The logic: if parsed date > today, assume previous year
        const result = parseKeepDate('Nov 20')
        const parsedDate = new Date(result)
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        // The result should be valid and should not be in the future
        expect(result).toMatch(/^\d{4}-11-20$/)
        expect(parsedDate.getTime()).toBeLessThanOrEqual(today.getTime() + 86400000) // Allow 1 day margin
    })

    it('handles case-insensitive month names', () => {
        expect(parseKeepDate('NOV 20, 2023')).toBe('2023-11-20')
        expect(parseKeepDate('nov 20, 2023')).toBe('2023-11-20')
        expect(parseKeepDate('November 20, 2023')).toBe('2023-11-20')
    })

    it('handles single-digit days', () => {
        expect(parseKeepDate('Nov 5, 2023')).toBe('2023-11-05')
        expect(parseKeepDate('Jan 1, 2024')).toBe('2024-01-01')
    })

    it('returns empty string for invalid dates', () => {
        expect(parseKeepDate('Invalid date')).toBe('')
        expect(parseKeepDate('Feb 30, 2023')).toBe('')
        expect(parseKeepDate('Not a date')).toBe('')
    })

    it('returns empty string for empty or null input', () => {
        expect(parseKeepDate('')).toBe('')
        expect(parseKeepDate('   ')).toBe('')
    })

    it('handles "Edited" prefix in date text', () => {
        // The function should still extract the date part
        const result = parseKeepDate('Edited Nov 20')
        // Should still parse the date part
        expect(result).toMatch(/^\d{4}-11-20$/)
    })

    it('parses time-only format as today', () => {
        const today = new Date()
        const todayISO = `${String(today.getFullYear())}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

        expect(parseKeepDate('9:24 AM')).toBe(todayISO)
        expect(parseKeepDate('13:00')).toBe(todayISO)
        expect(parseKeepDate('Created 9:24 AM')).toBe(todayISO)
        expect(parseKeepDate('Edited 13:00')).toBe(todayISO)
    })

    it('parses "Yesterday" keyword', () => {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        const yesterdayISO = `${String(yesterday.getFullYear())}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`

        expect(parseKeepDate('Yesterday')).toBe(yesterdayISO)
        expect(parseKeepDate('YESTERDAY')).toBe(yesterdayISO)
        expect(parseKeepDate('Created Yesterday')).toBe(yesterdayISO)
        expect(parseKeepDate('Edited Yesterday')).toBe(yesterdayISO)
    })
})
