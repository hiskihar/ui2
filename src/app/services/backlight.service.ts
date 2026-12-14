import { Injectable, computed, inject } from '@angular/core';
import { LockService } from './lock.service';
import { SettingsService } from './settings.service';

/**
 * The light in the phone's keys. It is on exactly while the screen is on,
 * unless the keypad light is turned off in the settings.
 */
@Injectable({
    providedIn: 'root'
})
export class BacklightService {
    private settings = inject(SettingsService);
    private lock = inject(LockService);

    /** Whether the keys are lit right now. */
    readonly on = computed(() => this.settings.backlight() && this.lock.screenOn());
}
