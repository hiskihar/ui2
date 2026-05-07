import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PhoneComponent } from './features/phone/phone.component';


@Component({
    selector: 'app-root',
    imports: [RouterOutlet, PhoneComponent],
    templateUrl: './app.html',
    styleUrl: './app.scss'
})
export class App {
    protected readonly title = signal('dumbphone');
}
