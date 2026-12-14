import { PhoneKey } from './keypress.models';

export type Direction = 'up' | 'down' | 'left' | 'right';

/**
 * Which key an arrow key moves to, from each key, when browsing the phone
 * keyboard with a physical keyboard. No entry means there's nothing that way
 * (the focus stays where it is).
 *
 * The keys are laid out like this:
 *
 *    option    [ up ]    back
 *    accept   left select right   decline
 *             [down ]
 *      1         2         3
 *      4         5         6
 *      7         8         9
 *      *         0         #
 *
 * It's a table rather than being worked out from the key positions so that
 * every move is exactly what's wanted (the D-pad's keys, for instance, are
 * one shape).
 */
export const KEY_NAVIGATION: Readonly<Record<PhoneKey, Partial<Record<Direction, PhoneKey>>>> = {
    // The left soft keys and the D-pad
    option:  { down: 'accept', right: 'left' },
    accept:  { up: 'option', down: '1', right: 'left' },
    up:      { down: 'select', left: 'left', right: 'right' },
    left:    { up: 'up', down: 'down', left: 'option', right: 'select' },
    select:  { up: 'up', down: 'down', left: 'left', right: 'right' },
    right:   { up: 'up', down: 'down', left: 'select', right: 'back' },
    down:    { up: 'select', down: '2', left: 'left', right: 'right' },
    // The right soft keys
    back:    { down: 'decline', left: 'right' },
    decline: { up: 'back', down: '3', left: 'right' },

    // The number pad
    '1': { up: 'accept', right: '2', down: '4' },
    '2': { up: 'down', left: '1', right: '3', down: '5' },
    '3': { up: 'decline', left: '2', down: '6' },
    '4': { up: '1', right: '5', down: '7' },
    '5': { up: '2', left: '4', right: '6', down: '8' },
    '6': { up: '3', left: '5', down: '9' },
    '7': { up: '4', right: '8', down: '*' },
    '8': { up: '5', left: '7', right: '9', down: '0' },
    '9': { up: '6', left: '8', down: '#' },
    '*': { up: '7', right: '0' },
    '0': { up: '8', left: '*', right: '#' },
    '#': { up: '9', left: '0' },
};

/** Arrow keys (KeyboardEvent.key) and the direction they move in. */
export const ARROW_DIRECTIONS: Readonly<Record<string, Direction>> = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
};
