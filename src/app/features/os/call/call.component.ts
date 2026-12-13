import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

/** How long the (mock) phone rings before the other end answers. */
const RING_SECONDS = 4;

/**
 * The call screen: who is being called, and "Ringing..." until they answer,
 * then how long the call has lasted (mm:ss). Back ends the call and returns to the contacts; Decline ends it and goes home.
 */
@Component({
    selector: 'app-call',
    templateUrl: './call.component.html',
    styleUrl: './call.component.scss',
    standalone: true,
    imports: [NavBarComponent],
})
export class CallComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;
    private timer?: ReturnType<typeof setInterval>;

    protected readonly target = this.osState.currentCall;

    /** Seconds since the call was placed. */
    private readonly elapsed = signal(0);

    protected readonly answered = computed(() => this.elapsed() >= RING_SECONDS);

    /** "Ringing..." or the time since they answered, as mm:ss. */
    protected readonly status = computed(() => {
        if (!this.answered()) return 'Ringing...';

        const seconds = this.elapsed() - RING_SECONDS;
        const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
        const ss = String(seconds % 60).padStart(2, '0');
        return `${mm}:${ss}`;
    });

    ngOnInit() {
        this.timer = setInterval(() => this.elapsed.update(s => s + 1), 1000);

        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'call') return;

            if (event.id === 'back') {
                this.osState.openApp('contacts');
            } else if (event.id === 'decline') {
                this.osState.goHome(); // the red key always ends up on the home screen
            }
        });
    }

    ngOnDestroy() {
        clearInterval(this.timer);
        this.sub.unsubscribe();
    }
}
