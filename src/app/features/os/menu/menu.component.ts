import { Component } from '@angular/core';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

@Component({
    selector: 'app-menu',
    imports: [NavBarComponent],
    templateUrl: './menu.component.html',
    styleUrl: './menu.component.scss',
})
export class MenuComponent {
    selectedIndex: 0|1|2|3 = 0;
    
}
