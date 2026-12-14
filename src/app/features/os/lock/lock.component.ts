import { Component, inject } from '@angular/core';
import { LockService } from '../../../services/lock.service';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

/** The locked phone: wallpaper, a single "Unlock" soft key, and a hint modal. */
@Component({
    selector: 'app-lock',
    templateUrl: './lock.component.html',
    styleUrl: './lock.component.scss',
    imports: [NavBarComponent],
})
export class LockComponent {
    protected lock = inject(LockService);
}
