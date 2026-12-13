import { T9Engine } from './t9';

const typed = (engine: T9Engine, ...keys: string[]) => keys.forEach(key => engine.pressKey(key));

describe('T9Engine', () => {
    it('cycles through a key\'s characters while the same key is pressed', () => {
        const e = new T9Engine('', { caseMode: 'lower' });
        typed(e, '2');
        expect(e.text).toBe('a');
        typed(e, '2', '2');
        expect(e.text).toBe('c');
        typed(e, '2');
        expect(e.text).toBe('2');
        typed(e, '2', '2', '2', '2', '2', '2', '2', '2'); // up to the last one, ç
        expect(e.text).toBe('ç');
        typed(e, '2'); // 12 characters, so it wraps around
        expect(e.text).toBe('a');
    });

    it('starts a new character when another key is pressed or the pending one is committed', () => {
        const e = new T9Engine('', { caseMode: 'lower' });
        typed(e, '4', '4', '3', '3');
        expect(e.text).toBe('he');
        e.commit();
        typed(e, '5', '5', '5');
        e.commit();
        typed(e, '5');
        expect(e.text).toBe('hel' + 'j');
    });

    it('follows the character table for every key', () => {
        const e = new T9Engine('', { caseMode: 'lower', allowNewline: true });
        const expected: Record<string, string> = {
            '1': `.,'?!"1-()@/:_`, '2': 'abc2äæåàáâãç', '3': 'def3èéêëđ', '4': 'ghi4ìíîï', '5': 'jkl5£',
            '6': 'mno6öøòóôõñ', '7': 'pqrs7$', '8': 'tuv8ùúûü', '9': 'wxyz9ýþ', '0': ' 0\n',
        };
        for (const [key, chars] of Object.entries(expected)) {
            const seen: string[] = [];
            e.clear();
            for (let i = 0; i < chars.length; i++) {
                e.pressKey(key);
                seen.push(e.text);
            }
            expect(seen.join('')).toBe(chars);
        }
    });

    it('leaves the newline out of key 0 for single-line fields', () => {
        const e = new T9Engine('', { caseMode: 'lower' });
        typed(e, '0', '0', '0');
        expect(e.text).toBe(' ');
    });

    it('types the key itself on a long press', () => {
        const e = new T9Engine('', { caseMode: 'lower' });
        typed(e, '2');
        e.typeLiteral('2');
        e.typeLiteral('*');
        e.typeLiteral('#');
        expect(e.text).toBe('a2*#');
    });

    it('cycles case lower > Capitalized > UPPER > lower', () => {
        const e = new T9Engine('', { caseMode: 'lower' });
        const modes = [];
        for (let i = 0; i < 4; i++) {
            e.toggleCase();
            modes.push(e.caseMode);
        }
        expect(modes).toEqual(['capitalized', 'upper', 'lower', 'capitalized']);
    });

    it('capitalizes sentence starts in Capitalized mode', () => {
        const e = new T9Engine('', { caseMode: 'capitalized' });
        typed(e, '4', '4'); e.commit(); typed(e, '4', '4', '4'); // h i
        expect(e.text).toBe('Hi');
        e.commit();
        typed(e, '1'); e.commit(); typed(e, '0'); e.commit(); // ". "
        typed(e, '8');
        expect(e.text).toBe('Hi. T');
    });

    it('writes everything in capitals in UPPER mode, but leaves digits and symbols', () => {
        const e = new T9Engine('', { caseMode: 'upper' });
        typed(e, '2', '2', '2', '2');
        expect(e.text).toBe('2');
        e.clear();
        typed(e, '2', '2', '2', '2', '2', '2', '2', '2', '2', '2', '2'); // ...ã
        expect(e.text).toBe('Ã');
    });

    it('keeps the capital while cycling a Capitalized letter', () => {
        const e = new T9Engine('', { caseMode: 'capitalized' });
        typed(e, '2', '2');
        expect(e.text).toBe('B');
    });

    it('deletes before the cursor and moves the cursor', () => {
        const e = new T9Engine('abc', { caseMode: 'lower' });
        e.moveCursor(-1);
        expect(e.backspace()).toBe(true);
        expect(e.text).toBe('ac');
        e.moveCursor(-5);
        expect(e.cursor).toBe(0);
        expect(e.backspace()).toBe(false);
        e.typeLiteral('x');
        expect(e.text).toBe('xac');
    });

    it('respects the maximum length', () => {
        const e = new T9Engine('', { caseMode: 'lower', maxLength: 2 });
        typed(e, '2'); e.commit(); typed(e, '3'); e.commit(); typed(e, '4');
        expect(e.text).toBe('ad');
        e.typeLiteral('9');
        expect(e.text).toBe('ad');
    });
});
