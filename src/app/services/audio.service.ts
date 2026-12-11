import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
    providedIn: 'root'
})
export class AudioService {
    private platformId = inject(PLATFORM_ID);

    private audio: HTMLAudioElement[] = isPlatformBrowser(this.platformId)
        ? Array.from({ length: 16 }, (_, i) => {
            const num = Math.ceil((i + 1) / 4);
            const char = ['a', 'b', 'c', 'd'][i % 4];
            const el = new Audio(`assets/audio/click_${num}${char}.mp3`);
            el.preload = 'auto';
            return el;
        })
        : [];

    playSound(i: number) {
        if (!this.audio.length) return;

        const variant = Math.floor(Math.random() * 4);
        const sound = this.audio[4 * i + variant];

        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(err => console.warn('Audio playback failed:', err));
        }
    }

    playKeyDown() {
        this.playSound(3);
    }

    playKeyUp() {
        this.playSound(1);
    }
}