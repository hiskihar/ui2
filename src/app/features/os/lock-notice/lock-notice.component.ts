import { Component, inject, input } from '@angular/core';
import { AudioService } from '../../../services/audio.service';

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
    constructor() {
        inject(AudioService).playAlert(); // shown only when it appears
    }

    readonly notice = input.required<'locked' | 'unlocked'>();
}
