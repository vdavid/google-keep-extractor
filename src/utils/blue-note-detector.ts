/**
 * Checks if a background color matches Google Keep blue (#284255).
 *
 * The CSS color #284255 is represented in RGB as rgb(40, 66, 85).
 */
export function isBlueBackgroundColor(bgColor: string | null): boolean {
    return bgColor ? bgColor.includes('40') && bgColor.includes('66') && bgColor.includes('85') : false
}
