import { describe, expect, it } from 'vitest';
import { phoneKeyFor } from './physical-keymap';

const row = (key: string) => phoneKeyFor({ key, location: 0 });
const numpad = (key: string) => phoneKeyFor({ key, location: 3 });

describe('phoneKeyFor', () => {
    it('maps the number row to the same digits', () => {
        for (const d of '0123456789') expect(row(d)).toBe(d);
    });

    it('mirrors the numpad rows to the phone layout (789/456/123 -> 123/456/789)', () => {
        expect(['7', '8', '9'].map(numpad)).toEqual(['1', '2', '3']);
        expect(['4', '5', '6'].map(numpad)).toEqual(['4', '5', '6']);
        expect(['1', '2', '3'].map(numpad)).toEqual(['7', '8', '9']);
        expect(numpad('0')).toBe('0');
    });

    it('maps numpad decimal to # and asterisk to *', () => {
        expect(numpad('.')).toBe('#');
        expect(numpad(',')).toBe('#');
        expect(numpad('*')).toBe('*');
        expect(row('*')).toBe('*');
        expect(row('#')).toBe('#');
    });

    it('maps navigation keys', () => {
        expect(row('w')).toBe('up');
        expect(row('a')).toBe('left');
        expect(row('s')).toBe('down');
        expect(row('d')).toBe('right');
        expect(row(' ')).toBe('select');
        expect(row('Insert')).toBe('option');
        expect(row('Delete')).toBe('accept');
        expect(row('PageUp')).toBe('back');
        expect(row('PageDown')).toBe('decline');
    });

    it('treats WASD the same in capitals (Caps Lock / Shift)', () => {
        expect(['W', 'A', 'S', 'D'].map(row)).toEqual(['up', 'left', 'down', 'right']);
    });

    it('leaves the arrow keys alone (they browse the phone keyboard)', () => {
        for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) expect(row(k)).toBeNull();
    });

    it('follows NumLock: the numpad\'s Delete acts as accept', () => {
        expect(numpad('Delete')).toBe('accept');
    });

    it('ignores everything else', () => {
        for (const k of ['q', 'Enter', 'Escape', 'F5', 'Tab', '+']) expect(row(k)).toBeNull();
        expect(numpad('+')).toBeNull();
    });
});
