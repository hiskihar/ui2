import { Component } from '@angular/core';
import { KeyboardComponent } from "../keyboard/keyboard.component";
import { OsComponent } from "../os/os.component";

@Component({
	selector: 'app-phone',
	standalone: true,
	templateUrl: './phone.component.html',
	styleUrls: ['./phone.component.scss'],
	imports: [KeyboardComponent, OsComponent]
})
export class PhoneComponent {
}
