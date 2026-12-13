/**
 * Multi-tap text entry ("T9" style) for the phone's number keys.
 *
 * Pressing a key repeatedly (before the pending character is committed, see
 * `commit()`) cycles through its characters; pressing another key, moving the
 * cursor or waiting commits the character. A long press of a key types the key
 * itself (1 => "1", * => "*", # => "#"). `#` cycles lowercase > Capitalized >
 * ALL CAPS, and `*` is for a symbol picker that doesn't exist yet (the text
 * field just reports it).
 *
 * This class only holds the text, the cursor and the cycling state, so it has
 * no timers or Angular in it; see TextFieldComponent for the UI around it.
 */

export type CaseMode = 'lower' | 'capitalized' | 'upper';

/** What each key cycles through, in order. */
export const T9_CHARS: Readonly<Record<string, readonly string[]>> = {
    '1': [...`.,'?!"1-()@/:_`],
    '2': [...'abc2äæåàáâãç'],
    '3': [...'def3èéêëđ'],
    '4': [...'ghi4ìíîï'],
    '5': [...'jkl5£'],
    '6': [...'mno6öøòóôõñ'],
    '7': [...'pqrs7$'],
    '8': [...'tuv8ùúûü'],
    '9': [...'wxyz9ýþ'],
    '0': [' ', '0', '\n'],
};

const CASE_ORDER: readonly CaseMode[] = ['lower', 'capitalized', 'upper'];

export interface T9Options {
    caseMode?: CaseMode;
    /** Key 0 only offers a newline when this is true. */
    allowNewline?: boolean;
    maxLength?: number;
}

export class T9Engine {
    text: string;
    cursor: number;
    caseMode: CaseMode;

    /** The key being cycled and which of its characters is showing (always the one before the cursor). */
    private pending: { key: string; index: number } | null = null;

    private readonly allowNewline: boolean;
    private readonly maxLength: number;

    constructor(text = '', options: T9Options = {}) {
        this.text = text;
        this.cursor = text.length;
        this.caseMode = options.caseMode ?? 'capitalized';
        this.allowNewline = options.allowNewline ?? false;
        this.maxLength = options.maxLength ?? Infinity;
    }

    get isEmpty(): boolean {
        return this.text.length === 0;
    }

    /** True while the character before the cursor can still be changed by pressing the same key. */
    get hasPending(): boolean {
        return this.pending !== null;
    }

    /** Short press of 0-9: add the key's first character, or cycle to its next one. */
    pressKey(key: string) {
        const options = this.optionsFor(key);
        if (!options.length) return;

        if (this.pending?.key === key) {
            this.pending.index = (this.pending.index + 1) % options.length;
            this.replaceBeforeCursor(this.withCase(options[this.pending.index], this.cursor - 1));
            return;
        }

        this.commit();
        if (this.text.length >= this.maxLength) return;

        this.insert(this.withCase(options[0], this.cursor));
        this.pending = { key, index: 0 };
    }

    /** Long press: type exactly this character. */
    typeLiteral(char: string) {
        this.commit();
        if (this.text.length >= this.maxLength) return;

        this.insert(char);
    }

    /** lowercase > Capitalized > ALL CAPS > lowercase... */
    toggleCase() {
        this.commit();
        this.caseMode = CASE_ORDER[(CASE_ORDER.indexOf(this.caseMode) + 1) % CASE_ORDER.length];
    }

    /** Deletes the character before the cursor. Returns false if there was none. */
    backspace(): boolean {
        this.pending = null;
        if (this.cursor === 0) return false;

        this.text = this.text.slice(0, this.cursor - 1) + this.text.slice(this.cursor);
        this.cursor--;
        return true;
    }

    clear() {
        this.pending = null;
        this.text = '';
        this.cursor = 0;
    }

    moveCursor(delta: number) {
        this.commit();
        this.cursor = Math.min(Math.max(this.cursor + delta, 0), this.text.length);
    }

    /** Accepts the character being cycled, so the same key now starts a new one. */
    commit() {
        this.pending = null;
    }

    private optionsFor(key: string): readonly string[] {
        const options = T9_CHARS[key] ?? [];
        return this.allowNewline ? options : options.filter(char => char !== '\n');
    }

    /** Applies the case mode to a character that goes at `position`. */
    private withCase(char: string, position: number): string {
        switch (this.caseMode) {
            case 'upper':
                return char.toUpperCase();
            case 'capitalized':
                // Sentence case: capital at the start and after ". ", "! ", "? " and new lines.
                return startsSentence(this.text.slice(0, position)) ? char.toUpperCase() : char;
            default:
                return char;
        }
    }

    private insert(char: string) {
        this.text = this.text.slice(0, this.cursor) + char + this.text.slice(this.cursor);
        this.cursor++;
    }

    private replaceBeforeCursor(char: string) {
        this.text = this.text.slice(0, this.cursor - 1) + char + this.text.slice(this.cursor);
    }
}

function startsSentence(before: string): boolean {
    return /^\s*$|[.!?]\s+$|\n\s*$/.test(before);
}
