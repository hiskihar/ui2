import { Component, signal, OnInit, OnDestroy, inject } from '@angular/core';
import { KeyboardService } from '../../services/keyboard.service';
import { PhoneKey, KeyEvent } from '../../models/keypress.models';
import { Subscription } from 'rxjs';
import { HomeComponent } from './home/home.component';
import { MenuComponent } from './menu/menu.component';

@Component({
	selector: 'app-os',
	templateUrl: './os.component.html',
	styleUrls: ['./os.component.scss'],
	imports: [HomeComponent, MenuComponent],
})
export class OsComponent implements OnInit, OnDestroy {
	state = signal('home');

	time = signal(this.getFormattedTime());
	connection = signal(3);
	
	private clockId: any;
	private connectionId: any;

	private keyboardService = inject(KeyboardService);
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
            this.handleHardwareInput(event);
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

	private handleHardwareInput(event: KeyEvent) {
        if (event.id === PhoneKey.Select) {
            
            if (this.state() === 'home') {
                this.state.set('menu');
            } 
            
            else if (this.state() === 'menu') {
            }
        }
        
        if (event.id === PhoneKey.Back) {
            this.state.set('home');
        }
    }
}