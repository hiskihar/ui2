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
        expect(row('ArrowUp')).toBe('up');
        expect(row('ArrowDown')).toBe('down');
        expect(row('ArrowLeft')).toBe('left');
        expect(row('ArrowRight')).toBe('right');
        expect(row(' ')).toBe('select');
        expect(row('Insert')).toBe('option');
        expect(row('Delete')).toBe('accept');
        expect(row('PageUp')).toBe('back');
        expect(row('PageDown')).toBe('decline');
    });

    it('follows NumLock: numpad arrows and Delete act as those keys', () => {
        expect(numpad('ArrowUp')).toBe('up');
        expect(numpad('Delete')).toBe('accept');
    });

    it('ignores everything else', () => {
        for (const k of ['a', 'Enter', 'Escape', 'F5', 'Tab', '+']) expect(row(k)).toBeNull();
        expect(numpad('+')).toBeNull();
    });
});
