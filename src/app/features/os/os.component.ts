import { Component, signal, OnInit, OnDestroy } from '@angular/core';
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
  	private timerId: any;

	ngOnInit() {
		this.timerId = setInterval(() => {
			const newTime = this.getFormattedTime();
			if (newTime !== this.time()) {
				this.time.set(newTime);
			}
		}, 1000);
	}

	ngOnDestroy() {
		if (this.timerId) {
			clearInterval(this.timerId);
		}
	}

	private getFormattedTime(): string {
		const now = new Date();
		const hours = now.getHours().toString().padStart(2, '0');
		const minutes = now.getMinutes().toString().padStart(2, '0');
		return `${hours}:${minutes}`;
	}
}
