import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PhoneKey } from '../models/keypress.models';

/** The kinds of key that sound different (one `<group>_down` / `<group>_up` mp3 pair each). */
type KeyGroup = 'top' | 'bottom' | 'dpad' | 'select' | 'number';

const KEY_GROUPS: Record<PhoneKey, KeyGroup> = {
    option: 'top',
    back: 'top',
    accept: 'bottom',
    decline: 'bottom',
    up: 'dpad',
    down: 'dpad',
    left: 'dpad',
    right: 'dpad',
    select: 'select',
    '1': 'number', '2': 'number', '3': 'number',
    '4': 'number', '5': 'number', '6': 'number',
    '7': 'number', '8': 'number', '9': 'number',
    '*': 'number', '0': 'number', '#': 'number',
};

/** Pause between two ring beeps. */
const RING_PAUSE_MS = 2000;

const GROUPS: KeyGroup[] = ['top', 'bottom', 'dpad', 'select', 'number'];

@Injectable({
    providedIn: 'root'
})
export class AudioService {
    private platformId = inject(PLATFORM_ID);

    /** `top_down`, `number_up`, ... (public/assets/audio/<name>.mp3). */
    private sounds = new Map<string, HTMLAudioElement>();

    constructor() {
        if (!isPlatformBrowser(this.platformId)) return;

        for (const group of GROUPS) {
            for (const direction of ['down', 'up']) {
                const el = new Audio(`assets/audio/${group}_${direction}.mp3`);
                el.preload = 'auto';
                this.sounds.set(`${group}_${direction}`, el);
            }
        }
    }

    // --- Tones ---------------------------------------------------------------

    /** Dial tone for a digit, `*` or `#` typed on the home screen. Plays to the end unless the next digit is typed. */
    playDial(key: string) {
        const name = key === '*' ? 'dialstar' : key === '#' ? 'dialhash' : /^[0-9]$/.test(key) ? `dial${key}` : '';
        if (!name) return;
        // A new digit cuts the previous tone off.
        this.dialTone?.pause();
        this.dialTone = this.playOnce(name);
    }

    private dialTone?: HTMLAudioElement;

    /** The "Alert" sound of the info notices (e.g. "Keypad locked"). */
    playAlert() {
        this.playOnce('alert');
    }

    /** The call-ended sound (5 beeps). Keeps playing after the call screen closes. */
    playDeclined() {
        this.playOnce('declined');
    }

    private ringTimer?: ReturnType<typeof setTimeout>;
    private ringing?: HTMLAudioElement;

    /** Repeats the (short) ring beep with a pause in between until stopRinging(). */
    startRinging() {
        if (!isPlatformBrowser(this.platformId)) return;
        this.stopRinging();

        const beep = () => {
            const el = new Audio('assets/audio/ring.mp3');
            this.ringing = el;
            el.addEventListener('ended', () => {
                this.ringTimer = setTimeout(beep, RING_PAUSE_MS);
            });
            el.play().catch(err => console.warn('Audio playback failed:', err));
        };
        beep();
    }

    stopRinging() {
        clearTimeout(this.ringTimer);
        this.ringTimer = undefined;
        if (this.ringing) {
            // Replace the handlers' effect: a paused sound never fires 'ended'.
            this.ringing.pause();
            this.ringing = undefined;
        }
    }

    /** Plays a sound from the start, in its own element so a short press never cuts it off. */
    private playOnce(name: string): HTMLAudioElement | undefined {
        if (!isPlatformBrowser(this.platformId)) return undefined;
        const el = new Audio(`assets/audio/${name}.mp3`);
        el.play().catch(err => console.warn('Audio playback failed:', err));
        return el;
    }

    playKeyDown(key: PhoneKey | '') {
        this.play(key, 'down');
    }

    playKeyUp(key: PhoneKey | '') {
        this.play(key, 'up');
    }

    private play(key: PhoneKey | '', direction: 'down' | 'up') {
        if (!key) return;

        const sound = this.sounds.get(`${KEY_GROUPS[key]}_${direction}`);
        if (!sound) return;

        sound.currentTime = 0;
        sound.play().catch(err => console.warn('Audio playback failed:', err));
    }
}
