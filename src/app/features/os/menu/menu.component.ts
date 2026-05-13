import { Component, signal, inject, OnInit, OnDestroy } from '@angular/core';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { PhoneKey, KeyEvent } from '../../../models/keypress.models';
import { Subscription } from 'rxjs';
import { NavBarComponent } from '../../os/nav-bar/nav-bar.component';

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

    selectedIndex = signal(0);
    private readonly totalItems = 4;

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
            case PhoneKey.Back:
                this.osState.openApp('home');
                break;
            case PhoneKey.Down:
                this.selectedIndex.update(i => (i + 1) % this.totalItems);
                break;
            case PhoneKey.Up:
                this.selectedIndex.update(i => (i + this.totalItems - 1) % this.totalItems);
                break;
            case PhoneKey.Select:
                console.log(`Opening item at index: ${this.selectedIndex()}`);
                break;
        }
    }
}