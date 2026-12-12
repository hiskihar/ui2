import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { Subscription } from 'rxjs';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { ListComponent, ListItem } from '../list/list.component';

@Component({
    selector: 'app-contacts',
    templateUrl: './contacts.component.html',
    styleUrl: './contacts.component.scss',
    standalone: true,
    imports: [NavBarComponent, ListComponent],
})
export class ContactsComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    // Placeholder contacts. Select opens the details, Accept (the green key) calls.
    readonly contacts: ListItem[] = [
        'Mom', 'Dad', 'Alex', 'Brooke', 'Casey', 'Dana', 'Eli', 'Frankie',
    ].map(name => ({
        title: name,
        actions: {
            select: () => console.log(`Opening details for ${name}`),
            accept: () => console.log(`Calling ${name}...`),
        },
    }));

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'contacts') return;

            // The list handles up / down and the items' own actions.
            if (event.id === 'back') {
                this.osState.openApp('home');
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }
}
