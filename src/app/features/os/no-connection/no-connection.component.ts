import { Component, inject, input, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { KeyboardService } from '../../../services/keyboard.service';
import { AppState, OsStateService } from '../../../services/os-state.service';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

/**
 * Stand-in for apps that need a network (Store, Internet): there is no
 * connection, so all they can do is say so. Back returns to the Menu.
 */
@Component({
    selector: 'app-no-connection',
    templateUrl: './no-connection.component.html',
    styleUrl: './no-connection.component.scss',
    standalone: true,
    imports: [NavBarComponent],
})
export class NoConnectionComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    /** The title shown on top. */
    readonly title = input.required<string>();
    /** The app this screen stands in for, so it only reacts while it is the active one. */
    readonly app = input.required<AppState>();

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== this.app()) return;

            if (event.id === 'back') {
                this.osState.openApp('menu');
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }
}
