import { PhoneKey } from './keypress.models';

/** The parts of a KeyboardEvent the mapping needs. */
export interface PhysicalKey {
    key: string;
    /** KeyboardEvent.location: 3 is the numeric keypad. */
    location: number;
}

const DOM_KEY_LOCATION_NUMPAD = 3;

/**
 * The numpad is laid out 789 / 456 / 123 while a phone is 123 / 456 / 789, so
 * the numpad's top row presses the phone's top row (and so on): the digits are
 * mirrored vertically. 0 stays 0.
 */
const NUMPAD_DIGITS: Record<string, PhoneKey> = {
    '7': '1', '8': '2', '9': '3',
    '4': '4', '5': '5', '6': '6',
    '1': '7', '2': '8', '3': '9',
    '0': '0',
};

const NAMED_KEYS: Record<string, PhoneKey> = {
    // WASD is the D-pad. (The arrow keys browse the phone keyboard instead, see
    // keyboard-navigation.ts.)
    w: 'up',
    a: 'left',
    s: 'down',
    d: 'right',
    ' ': 'select',
    Insert: 'option',
    Delete: 'accept',
    PageUp: 'back',
    PageDown: 'decline',
};

/**
 * Which phone key a physical keyboard key presses, or null if it isn't mapped.
 *
 * Based on `key` + `location` (not `code`) so it follows NumLock: with NumLock
 * off the numpad sends Delete, PageUp and so on, which then act as those keys.
 */
export function phoneKeyFor(event: PhysicalKey): PhoneKey | null {
    const { key, location } = event;
    const numpad = location === DOM_KEY_LOCATION_NUMPAD;

    if (/^[0-9]$/.test(key)) {
        return numpad ? NUMPAD_DIGITS[key] : (key as PhoneKey);
    }

    // Numpad decimal separator (. or , depending on the keyboard layout).
    if (numpad && (key === '.' || key === ',')) return '#';

    if (key === '*' || key === '#') return key; // incl. the numpad asterisk

    return NAMED_KEYS[key.length === 1 ? key.toLowerCase() : key] ?? null;
}
