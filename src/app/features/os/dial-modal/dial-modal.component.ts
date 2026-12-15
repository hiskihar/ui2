import { Component, computed, input } from '@angular/core';

/**
 * The number being dialled: a sheet right above the soft-key bar showing the
 * digits big (right-aligned, with a blinking caret after the last one; two rows of 10 characters that fill up like a display: when both are full a new digit shifts the oldest one out (it stays in the number, just not shown)), over a dimmed screen. The host (the home screen) owns the number
 * and the keys. Its app container must be `position: relative`.
 */
/** Characters per row. */
const ROW_LENGTH = 10;

@Component({
    selector: 'app-dial-modal',
    standalone: true,
    template: `<div class="sheet"><div class="number">@for (row of rows(); track $index) {<div class="row">@for (c of row; track $index) {<span class="c">{{ c }}</span>}</div>}</div></div>`,
    styleUrl: './dial-modal.component.scss',
})
export class DialModalComponent {
    readonly number = input.required<string>();

    /** The last 20 characters: the bottom row holds the last 10, the top row the (up to 10) before them. */
    protected readonly rows = computed(() => {
        const shown = this.number().slice(-2 * ROW_LENGTH);
        return shown.length > ROW_LENGTH ? [shown.slice(0, -ROW_LENGTH), shown.slice(-ROW_LENGTH)] : [shown];
    });
}
