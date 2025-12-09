/**
 * Google Keep color definitions and utilities.
 *
 * Provides types and functions for working with Keep's 12 color options,
 * including both light and dark theme variants.
 */

/** Represents a Google Keep color with light and dark theme variants. */
export interface KeepColor {
    name: string
    lightColor: string
    darkColor: string
}

/** All available Google Keep colors in order. */
export const KEEP_COLORS: KeepColor[] = [
    { name: 'Default', lightColor: 'rgb(32,33,36)', darkColor: 'white' },
    { name: 'Coral', lightColor: '#faafa8', darkColor: '#77172e' },
    { name: 'Peach', lightColor: '#f39f76', darkColor: '#692b17' },
    { name: 'Sand', lightColor: '#fff8b8', darkColor: '#7c4a03' },
    { name: 'Mint', lightColor: '#e2f6d3', darkColor: '#264d3b' },
    { name: 'Sage', lightColor: '#b4ddd3', darkColor: '#0c625d' },
    { name: 'Fog', lightColor: '#d4e4ed', darkColor: '#256377' },
    { name: 'Storm', lightColor: '#aeccdc', darkColor: '#284255' },
    { name: 'Dusk', lightColor: '#d3bfdb', darkColor: '#472e5b' },
    { name: 'Blossom', lightColor: '#f6e2dd', darkColor: '#472e5b' },
    { name: 'Clay', lightColor: '#e9e3d4', darkColor: '#4b443a' },
    { name: 'Chalk', lightColor: '#efeff1', darkColor: '#232427' },
]

/**
 * Gets the default Keep color.
 * Used as fallback when a note's background doesn't match any defined color.
 */
export function getDefaultColor(): KeepColor {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion, @typescript-eslint/no-unnecessary-type-assertion
    return KEEP_COLORS[0]!
}

/**
 * Normalizes a color string to RGB format for consistent comparison.
 * Handles both hex and RGB formats.
 */
function normalizeToRgb(color: string): string {
    // If already RGB, return as-is
    if (color.startsWith('rgb')) {
        return color.replace(/\s/g, '')
    }

    // Convert hex to RGB
    const hex = color.replace('#', '')
    if (hex.length === 6) {
        const r = parseInt(hex.substring(0, 2), 16)
        const g = parseInt(hex.substring(2, 4), 16)
        const b = parseInt(hex.substring(4, 6), 16)
        return `rgb(${String(r)},${String(g)},${String(b)})`
    }

    return color
}

/**
 * Checks if a background color matches a Keep color.
 * Normalizes both colors to RGB for comparison to handle hex/RGB format differences.
 */
export function isMatchingColor(bgColor: string | null, color: KeepColor): boolean {
    if (!bgColor) return false

    const normalized = normalizeToRgb(bgColor)
    const lightNorm = normalizeToRgb(color.lightColor)
    const darkNorm = normalizeToRgb(color.darkColor)

    return normalized === lightNorm || normalized === darkNorm
}

/**
 * Gets a color by its name.
 * Returns the default color if not found.
 */
export function getColorByName(name: string): KeepColor {
    return KEEP_COLORS.find((c) => c.name === name) ?? getDefaultColor()
}
