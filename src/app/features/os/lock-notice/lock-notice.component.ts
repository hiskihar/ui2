import { Component, input } from '@angular/core';

/**
 * The "Keypad locked" / "Keypad unlocked" notice: dims the screen under the
 * status bar and shows a box in the middle, at least 35% of the screen tall.
 * The host renders it for 2 s after each lock or unlock.
 */
@Component({
    selector: 'app-lock-notice',
    templateUrl: './lock-notice.component.html',
    styleUrl: './lock-notice.component.scss',
})
export class LockNoticeComponent {
    readonly notice = input.required<'locked' | 'unlocked'>();
}
