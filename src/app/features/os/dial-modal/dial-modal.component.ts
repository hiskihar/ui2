import { Component, input } from '@angular/core';

/**
 * The number being dialled: a sheet right above the soft-key bar showing the
 * digits big (right-aligned, with a blinking caret after the last one), over a dimmed screen. The host (the home screen) owns the number
 * and the keys. Its app container must be `position: relative`.
 */
@Component({
    selector: 'app-dial-modal',
    standalone: true,
    template: '<div class="sheet"><div class="number">{{ number() }}</div></div>',
    styleUrl: './dial-modal.component.scss',
})
export class DialModalComponent {
    readonly number = input.required<string>();
}
