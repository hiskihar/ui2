import { Component, signal } from '@angular/core';

@Component({
	selector: 'os',
	templateUrl: './os.component.html',
	styleUrls: ['./os.component.scss']
})
export class OsComponent {
	state = signal('home');
}
