import { Component, signal, OnInit, OnDestroy, inject } from '@angular/core';
import { KeyboardService } from '../../services/keyboard.service';
import { OsStateService } from '../../services/os-state.service';
import { PhoneKey, KeyEvent } from '../../models/keypress.models';
import { Subscription } from 'rxjs';
import { HomeComponent } from './home/home.component';
import { MenuComponent } from './menu/menu.component';
import { ContactsComponent } from './contacts/contacts.component';
import { SettingsComponent } from './settings/settings.component';
import { ThemesComponent } from './themes/themes.component';
import { GalleryComponent } from './gallery/gallery.component';
import { NoConnectionComponent } from './no-connection/no-connection.component';
import { CallComponent } from './call/call.component';
import { MessagesComponent } from './messages/messages.component';
import { LockComponent } from './lock/lock.component';
import { LockNoticeComponent } from './lock-notice/lock-notice.component';
import { TextModeService } from '../../services/text-mode.service';
import { LockService } from '../../services/lock.service';
import { SettingsService } from '../../services/settings.service';

@Component({
	selector: 'app-os',
	templateUrl: './os.component.html',
	styleUrls: ['./os.component.scss'],
	imports: [HomeComponent, MenuComponent, ContactsComponent, SettingsComponent, ThemesComponent, GalleryComponent, NoConnectionComponent, CallComponent, MessagesComponent, LockComponent, LockNoticeComponent],
})
export class OsComponent implements OnInit, OnDestroy {

	private keyboardService = inject(KeyboardService);
	public osState = inject(OsStateService);
	protected settings = inject(SettingsService);
	protected lock = inject(LockService);
	protected textMode = inject(TextModeService);

	time = signal(this.getFormattedTime());
	connection = signal(3);
	
	private clockId: any;
	private connectionId: any;
	private keySub!: Subscription;

	ngOnInit() {
		this.clockId = setInterval(() => {
			const newTime = this.getFormattedTime();
			if (newTime !== this.time()) {
				this.time.set(newTime);
			}
		}, 1000);

		this.connectionId = setInterval(() => {
			this.updateConnection();
		}, 5000);

		this.keySub = this.keyboardService.keyEvents$.subscribe((event) => {
            // (the call screen ends the call first and then goes home itself)
            if (event.id === 'decline' && this.osState.activeApp() !== 'call') {
                // Global "Back to Home" button
                this.osState.openApp('home');
            }
        });
	}

	ngOnDestroy() {
		if (this.clockId) clearInterval(this.clockId);
        if (this.connectionId) clearInterval(this.connectionId);
        if (this.keySub) this.keySub.unsubscribe();
	}

	private updateConnection() {
		const current = this.connection();
		const rand = Math.random();
		if (rand < 0.90) {
			if (current < 4 && Math.random() > 0.9) {
				this.connection.set(current + 1);
			}
		} else if (rand < 0.98) {
			const shift = Math.random() > 0.4 ? 1 : -1;
			this.connection.set(Math.min(Math.max(current + shift, 0), 4));
		} else {
			this.connection.set(Math.random() > 0.5 ? 4 : 0);
		}
	}

	private getFormattedTime(): string {
		const now = new Date();
		const hours = now.getHours().toString().padStart(2, '0');
		const minutes = now.getMinutes().toString().padStart(2, '0');
		return `${hours}:${minutes}`;
	}
}