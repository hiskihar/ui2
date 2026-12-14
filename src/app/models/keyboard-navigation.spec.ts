import { describe, expect, it } from 'vitest';
import { KEY_NAVIGATION } from './keyboard-navigation';
import { PhoneKey } from './keypress.models';

describe('keyboard navigation', () => {
    it('does the moves that were asked for', () => {
        const nav = KEY_NAVIGATION;
        expect(nav.option.down).toBe('accept');
        expect(nav.back.down).toBe('decline');
        expect(nav.left.left).toBe('option');
        expect(nav.left.down).toBe('down');
        expect(nav.down.left).toBe('left');
        expect(nav.up.down).toBe('select');
        expect(nav.up.left).toBe('left');
        expect(nav.up.right).toBe('right');
        expect(nav.option.right).toBe('left');
        expect(nav.select.down).toBe('down');
        expect(nav.down.down).toBe('2');
        expect(nav.accept.down).toBe('1');
        expect(nav['2'].up).toBe('down');
    });

    it('only leads to keys that exist', () => {
        const keys = Object.keys(KEY_NAVIGATION);
        for (const moves of Object.values(KEY_NAVIGATION)) {
            for (const target of Object.values(moves)) expect(keys).toContain(target);
        }
    });

    it('reaches every key from select', () => {
        const seen = new Set<PhoneKey>(['select']);
        const queue: PhoneKey[] = ['select'];
        while (queue.length) {
            for (const target of Object.values(KEY_NAVIGATION[queue.shift()!])) {
                if (!seen.has(target)) {
                    seen.add(target);
                    queue.push(target);
                }
            }
        }
        expect(seen.size).toBe(Object.keys(KEY_NAVIGATION).length);
    });

    it('lets you get back the way you came on the number pad', () => {
        for (const key of '123456789*0#') {
            const k = key as PhoneKey;
            const { right, down } = KEY_NAVIGATION[k];
            if (right) expect(KEY_NAVIGATION[right].left).toBe(k);
            if (down && /[0-9*#]/.test(down)) expect(KEY_NAVIGATION[down].up).toBe(k);
        }
    });
});
