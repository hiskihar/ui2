import { Component, OnInit, inject, input } from '@angular/core';
import { AudioService } from '../../../services/audio.service';

/**
 * A short message over an app, shown by the app for a moment (e.g. "Nothing to
 * save"). Like the modal it dims the app's content area (the host app must be
 * `position: relative`) and sits right above the soft-key bar, at least 35% of
 * the screen tall.
 */
@Component({
    selector: 'app-notice',
    standalone: true,
    template: '<div class="box">{{ text() }}</div>',
    styleUrl: './notice.component.scss',
})
export class NoticeComponent implements OnInit {
    private audio = inject(AudioService);

    readonly text = input.required<string>();
    /** Plays the alert sound when it appears (off when the host has a sound of its own). */
    readonly sound = input(true);

    ngOnInit() {
        if (this.sound()) this.audio.playAlert();
    }
}
