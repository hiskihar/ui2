import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { RING_TIMEOUT_SECONDS, sampleAnswerDelay, willAnswer } from '../../../models/call-sim';
import { contactSubtext, contactTitle } from '../../../models/contact.models';
import { AudioService } from '../../../services/audio.service';
import { NoticeComponent } from '../notice/notice.component';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

type Phase = 'ringing' | 'connected' | 'no-answer' | 'ended';

/** How long "No answer" stays on screen before returning to the contacts. */
const NO_ANSWER_SCREEN_MS = 2500;

/** How long "Call ended" stays on screen (the 5 declined beeps play meanwhile) before going home. */
const ENDED_SCREEN_MS = 2500;

/**
 * The call screen: who is being called, and "Ringing..." until they answer,
 * then how long the call has lasted (mm:ss).
 *
 * Whether the contact answers is random, using their `answerChance`. If they
 * do, it takes a different time each call (mostly around 10 seconds); if not,
 * it rings for a minute, shows "No answer" and goes back to the contacts.
 * Back ends the call and returns to the contacts; Decline ends it and goes home.
 */
@Component({
    selector: 'app-call',
    templateUrl: './call.component.html',
    styleUrl: './call.component.scss',
    standalone: true,
    imports: [NavBarComponent, NoticeComponent],
})
export class CallComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private audio = inject(AudioService);
    private sub!: Subscription;
    private timer?: ReturnType<typeof setInterval>;
    private leaveTimer?: ReturnType<typeof setTimeout>;

    protected readonly target = this.osState.currentCall;
    protected readonly title = computed(() => { const t = this.target(); return t ? contactTitle(t) : ''; });
    protected readonly subtext = computed(() => { const t = this.target(); return t ? contactSubtext(t) : ''; });

    /** Seconds since the call was placed. */
    private readonly elapsed = signal(0);
    protected readonly phase = signal<Phase>('ringing');

    /** After how many seconds they answer, or null if they never do. */
    private answerAt: number | null = null;

    /** 0-3 dots after "Ringing", looping once a second. */
    protected readonly dots = computed(() => this.elapsed() % 4);

    protected readonly answered = computed(() => this.phase() === 'connected');

    /** "Ringing" with 0-3 looping dots, the time since they answered as mm:ss, or "No answer". */
    protected readonly status = computed(() => {
        switch (this.phase()) {
            case 'ringing':
                return 'Ringing';
            case 'no-answer':
                return 'No answer';
            case 'ended':
                return '';
            case 'connected': {
                const seconds = this.elapsed() - (this.answerAt ?? 0);
                const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
                const ss = String(seconds % 60).padStart(2, '0');
                return `${mm}:${ss}`;
            }
        }
    });

    ngOnInit() {
        const chance = this.target()?.answerChance ?? 0;
        this.answerAt = willAnswer(chance) ? sampleAnswerDelay() : null;

        this.timer = setInterval(() => this.tick(), 1000);
        this.audio.startRinging();

        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'call') return;

            if (this.phase() === 'ended') {
                if (event.id === 'decline') this.osState.goHome();
                return;
            }

            // Ending the call (Back goes to the contacts, the red key home) shows "Call ended" while the beeps play.
            if (event.id === 'back') {
                this.endCall('contacts');
            } else if (event.id === 'decline') {
                this.endCall('home');
            }
        });
    }

    ngOnDestroy() {
        clearInterval(this.timer);
        clearTimeout(this.leaveTimer);
        this.audio.stopRinging();
        this.sub.unsubscribe();
    }

    private endCall(then: 'contacts' | 'home') {
        clearInterval(this.timer);
        clearTimeout(this.leaveTimer);
        this.audio.stopRinging();
        this.audio.playDeclined();
        this.phase.set('ended');
        this.leaveTimer = setTimeout(
            () => then === 'home' ? this.osState.goHome() : this.osState.openApp('contacts'),
            ENDED_SCREEN_MS,
        );
    }

    private tick() {
        this.elapsed.update(s => s + 1);

        if (this.phase() === 'ringing') {
            if (this.answerAt !== null && this.elapsed() >= this.answerAt) {
                this.phase.set('connected');
                this.audio.stopRinging();
            } else if (this.answerAt === null && this.elapsed() >= RING_TIMEOUT_SECONDS) {
                this.phase.set('no-answer');
                this.audio.stopRinging();
                clearInterval(this.timer);
                this.leaveTimer = setTimeout(() => this.osState.openApp('contacts'), NO_ANSWER_SCREEN_MS);
            }
        }
    }
}
