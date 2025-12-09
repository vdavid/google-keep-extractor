/**
 * Chrome storage operations for managing selected colors.
 *
 * Handles persistent storage of user's color selections across sessions.
 */

const STORAGE_KEY = 'selectedColors'

// Guard against chrome API not being available
function getChromeStorage() {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (typeof chrome === 'undefined' || !chrome.storage) {
        throw new Error('Chrome storage API is not available')
    }
    return chrome.storage.local
}

export function getDefaultSelectedColors(): string[] {
    return []
}

export async function loadSelectedColors(): Promise<string[]> {
    try {
        const storage = getChromeStorage()
        const result = await storage.get(STORAGE_KEY)
        const colors = result[STORAGE_KEY] as string[] | undefined
        return colors ?? getDefaultSelectedColors()
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Error loading selected colors:', error)
        return getDefaultSelectedColors()
    }
}

export async function saveSelectedColors(colorNames: string[]): Promise<void> {
    try {
        const storage = getChromeStorage()
        await storage.set({ [STORAGE_KEY]: colorNames })
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Error saving selected colors:', error)
    }
}
