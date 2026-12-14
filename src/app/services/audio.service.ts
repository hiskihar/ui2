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
