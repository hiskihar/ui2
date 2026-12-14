import { Injectable, signal } from '@angular/core';

/**
 * What the status bar shows for the text field being typed into: its case
 * (abc / Abc / ABC). Fields report in while they are active and out when they
 * stop, and a field only clears what it set itself, so handing the focus from
 * one field to another is safe in any order.
 */
@Injectable({
    providedIn: 'root'
})
export class TextModeService {
    private readonly _current = signal<{ owner: object; label: string } | null>(null);

    /** The case label to show, or null when no text can be typed. */
    readonly label = () => this._current()?.label ?? null;

    show(owner: object, label: string) {
        this._current.set({ owner, label });
    }

    hide(owner: object) {
        if (this._current()?.owner === owner) this._current.set(null);
    }
}
