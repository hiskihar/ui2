import { Component, computed, inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { SettingsService } from '../../../services/settings.service';
import { THEMES } from '../../../models/theme.models';
import { ListComponent, ListItem } from '../list/list.component';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

@Component({
    selector: 'app-themes',
    templateUrl: './themes.component.html',
    styleUrl: './themes.component.scss',
    standalone: true,
    imports: [NavBarComponent, ListComponent],
})
export class ThemesComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private settings = inject(SettingsService);
    private sub!: Subscription;

    /** One row per theme; the current one is marked, Select applies the highlighted one. */
    readonly items = computed<ListItem[]>(() =>
        THEMES.map(theme => ({
            title: theme.name,
            value: this.settings.theme() === theme.id ? 'Active' : undefined,
            actions: { select: () => this.settings.setTheme(theme.id) },
        })),
    );

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'themes') return;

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
