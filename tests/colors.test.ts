import { describe, it, expect } from 'vitest'

import { KEEP_COLORS, getDefaultColor, isMatchingColor, getColorByName } from '../src/utils/colors'

describe('colors', () => {
    describe('KEEP_COLORS', () => {
        it('should have 12 colors', () => {
            expect(KEEP_COLORS).toHaveLength(12)
        })

        it('should have correct first color', () => {
            expect(KEEP_COLORS[0]?.name).toBe('Default')
        })

        it('should have Storm color at index 7', () => {
            expect(KEEP_COLORS[7]?.name).toBe('Storm')
        })

        it('all colors should have name, lightColor, and darkColor', () => {
            KEEP_COLORS.forEach((color) => {
                expect(color.name).toBeDefined()
                expect(color.lightColor).toBeDefined()
                expect(color.darkColor).toBeDefined()
            })
        })
    })

    describe('getDefaultColor', () => {
        it('should return Default color', () => {
            const color = getDefaultColor()
            expect(color.name).toBe('Default')
        })
    })

    describe('isMatchingColor', () => {
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion, @typescript-eslint/no-unnecessary-type-assertion
        const stormColor = KEEP_COLORS[7]!
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion, @typescript-eslint/no-unnecessary-type-assertion
        const coralColor = KEEP_COLORS[1]!

        it('should match Storm dark color with RGB format', () => {
            expect(isMatchingColor('rgb(40, 66, 85)', stormColor)).toBe(true)
        })

        it('should match Storm dark color with RGB without spaces', () => {
            expect(isMatchingColor('rgb(40,66,85)', stormColor)).toBe(true)
        })

        it('should match Storm light color with hex format', () => {
            expect(isMatchingColor('#aeccdc', stormColor)).toBe(true)
        })

        it('should match Coral light color', () => {
            expect(isMatchingColor('#faafa8', coralColor)).toBe(true)
        })

        it('should not match unrelated color', () => {
            expect(isMatchingColor('#000000', stormColor)).toBe(false)
        })

        it('should return false for null color', () => {
            expect(isMatchingColor(null, stormColor)).toBe(false)
        })

        it('should return false for empty string', () => {
            expect(isMatchingColor('', stormColor)).toBe(false)
        })
    })

    describe('getColorByName', () => {
        it('should return color by exact name', () => {
            const color = getColorByName('Storm')
            expect(color.name).toBe('Storm')
        })

        it('should return default color for unknown name', () => {
            const color = getColorByName('Unknown')
            expect(color.name).toBe('Default')
        })

        it('should be case-sensitive', () => {
            const color = getColorByName('storm')
            expect(color.name).toBe('Default')
        })
    })
})
