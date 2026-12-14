import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

/** Photo gallery. There is no camera or import, so it is always empty. */
@Component({
    selector: 'app-gallery',
    templateUrl: './gallery.component.html',
    styleUrl: './gallery.component.scss',
    standalone: true,
    imports: [NavBarComponent],
})
export class GalleryComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'gallery') return;

            if (event.id === 'back') {
                this.osState.openApp('menu');
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }
}
