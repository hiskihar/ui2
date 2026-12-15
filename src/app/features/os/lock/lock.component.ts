import { Component, computed, inject } from '@angular/core';
import { wallpaperUrl } from '../../../models/theme.models';
import { SettingsService } from '../../../services/settings.service';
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
    private settings = inject(SettingsService);

    protected readonly wallpaper = computed(() => wallpaperUrl(this.settings.theme()));
}
