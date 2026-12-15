import { Component, signal, inject, OnInit, OnDestroy } from '@angular/core';
import { KeyboardService } from '../../../services/keyboard.service';
import { AppState, OsStateService } from '../../../services/os-state.service';
import { KeyEvent } from '../../../models/keypress.models';
import { Subscription } from 'rxjs';
import { NavBarComponent } from '../../os/nav-bar/nav-bar.component';

interface MenuApp {
    name: string;
    /** The OS view this shortcut opens; omitted for placeholders that don't exist yet. */
    opens?: AppState;
}

@Component({
    selector: 'app-menu',
    templateUrl: './menu.component.html',
    styleUrl: './menu.component.scss',
    standalone: true,
    imports: [NavBarComponent],
})
export class MenuComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    /** The grid is 3 columns wide; it fills left to right, top to bottom. */
    readonly columns = 3;

    readonly apps: MenuApp[] = [
        { name: 'Settings', opens: 'settings' },
        { name: 'Themes', opens: 'themes' },
        { name: 'Contacts', opens: 'contacts' },
        { name: 'Gallery', opens: 'gallery' },
        { name: 'Messages', opens: 'messages' },
        { name: 'Store', opens: 'store' },
        { name: 'Internet', opens: 'internet' },
    ];

    selectedIndex = signal(0);

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'menu') return;

            this.handleInput(event);
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }

    private handleInput(event: KeyEvent) {
        switch (event.id) {
            case 'back':
                this.osState.openApp('home');
                break;
            case 'left':
                this.moveBy(-1);
                break;
            case 'right':
                this.moveBy(1);
                break;
            case 'up':
                this.moveRow(-1);
                break;
            case 'down':
                this.moveRow(1);
                break;
            case 'select':
                this.openSelected();
                break;
        }
    }

    /** Left / right: previous / next shortcut, wrapping around the whole grid. */
    private moveBy(step: number) {
        const total = this.apps.length;
        this.selectedIndex.update(i => (i + step + total) % total);
    }

    /** Up / down: same column in the previous / next row, wrapping around. */
    private moveRow(step: number) {
        const total = this.apps.length;
        const rows = Math.ceil(total / this.columns);

        this.selectedIndex.update(i => {
            const column = i % this.columns;
            const row = (Math.floor(i / this.columns) + step + rows) % rows;
            // The last row can be shorter than the others.
            return Math.min(row * this.columns + column, total - 1);
        });
    }

    private openSelected() {
        const app = this.apps[this.selectedIndex()];
        if (app.opens) {
            this.osState.openApp(app.opens);
        } else {
            console.log(`${app.name} is not available yet.`);
        }
    }
}
