import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { PhoneKey } from '../../../models/keypress.models';
import { Subscription } from 'rxjs';
import { NavBarComponent } from '../../os/nav-bar/nav-bar.component';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss',
    standalone: true,
    imports: [NavBarComponent],
})
export class HomeComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'home') return;

            if (event.id === 'select' && !event.isLongPress) {
                this.osState.openApp('menu');
            }

            if (event.id === 'option' && !event.isLongPress) {
                this.osState.openApp('contacts');
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }
}