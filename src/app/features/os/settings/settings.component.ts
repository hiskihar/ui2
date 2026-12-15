import { Component, computed, inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { SettingsService } from '../../../services/settings.service';
import { ListComponent, ListItem } from '../list/list.component';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

@Component({
    selector: 'app-settings',
    templateUrl: './settings.component.html',
    styleUrl: './settings.component.scss',
    standalone: true,
    imports: [NavBarComponent, ListComponent],
})
export class SettingsComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private settings = inject(SettingsService);
    private sub!: Subscription;

    /** One row per setting; Select changes it. */
    readonly items = computed<ListItem[]>(() => [
        {
            title: 'Dark mode',
            value: this.settings.darkMode() ? 'On' : 'Off',
            actions: { select: () => this.settings.toggleDarkMode() },
        },
        {
            title: 'Keypad light',
            value: this.settings.backlight() ? 'On' : 'Off',
            actions: { select: () => this.settings.toggleBacklight() },
        },
        {
            title: 'Match phone color',
            value: this.settings.matchPhoneColor() ? 'On' : 'Off',
            actions: { select: () => this.settings.toggleMatchPhoneColor() },
        },
    ]);

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'settings') return;

            // The list handles up / down and the items' own actions.
            if (event.id === 'back') {
                this.osState.openApp('menu');
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }
}
