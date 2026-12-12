import { Component, signal, inject, OnDestroy, OnInit } from '@angular/core';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { PhoneKey, KeyEvent } from '../../../models/keypress.models';
import { Subscription } from 'rxjs';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

@Component({
    selector: 'app-contacts',
    templateUrl: './contacts.component.html',
    styleUrl: './contacts.component.scss',
    standalone: true,
    imports: [NavBarComponent],
})
export class ContactsComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    selectedIndex = signal(0);
    private readonly totalItems = 4;

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'contacts') return;

            if (event.id === 'select' && !event.isLongPress) {
                this.osState.openApp('menu');
            }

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
            case 'down':
                this.selectedIndex.update(i => (i + 1) % this.totalItems);
                break;
            case 'up':
                this.selectedIndex.update(i => (i + this.totalItems - 1) % this.totalItems);
                break;
            case 'select':
                console.log(`Opening item at index: ${this.selectedIndex()}`);
                break;
        }
    }
}
