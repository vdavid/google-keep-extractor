import { describe, it, expect, beforeEach, vi } from 'vitest'

import { loadSelectedColors, saveSelectedColors, getDefaultSelectedColors } from '../src/utils/color-storage'

// Mock Chrome storage API
const mockStorageLocal = {
    get: vi.fn(),
    set: vi.fn(),
}

// Setup global chrome mock
// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
global.chrome = {
    storage: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment
        local: mockStorageLocal as any,
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any

describe('color-storage', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('getDefaultSelectedColors', () => {
        it('should return empty array', () => {
            const colors = getDefaultSelectedColors()
            expect(colors).toEqual([])
        })
    })

    describe('loadSelectedColors', () => {
        it('should return stored colors', async () => {
            mockStorageLocal.get.mockResolvedValueOnce({ selectedColors: ['Storm', 'Coral'] })

            const colors = await loadSelectedColors()

            expect(colors).toEqual(['Storm', 'Coral'])
            expect(mockStorageLocal.get).toHaveBeenCalledWith('selectedColors')
        })

        it('should return default colors when storage is empty', async () => {
            mockStorageLocal.get.mockResolvedValueOnce({})

            const colors = await loadSelectedColors()

            expect(colors).toEqual([])
        })

        it('should return default colors on error', async () => {
            mockStorageLocal.get.mockRejectedValueOnce(new Error('Storage error'))

            const colors = await loadSelectedColors()

            expect(colors).toEqual([])
        })
    })

    describe('saveSelectedColors', () => {
        it('should save colors to storage', async () => {
            await saveSelectedColors(['Storm', 'Coral', 'Peach'])

            expect(mockStorageLocal.set).toHaveBeenCalledWith({
                selectedColors: ['Storm', 'Coral', 'Peach'],
            })
        })

        it('should handle storage errors gracefully', async () => {
            mockStorageLocal.set.mockRejectedValueOnce(new Error('Storage error'))

            // Should not throw
            await saveSelectedColors(['Storm'])

            expect(mockStorageLocal.set).toHaveBeenCalled()
        })
    })
})
