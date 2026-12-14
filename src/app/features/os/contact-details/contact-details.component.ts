import { Component, OnDestroy, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { Contact, contactFirstName, contactLastName } from '../../../models/contact.models';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { ListItem } from '../list/list.component';
import { ModalComponent } from '../modal/modal.component';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

/**
 * A contact's surname, first name and phone number (whichever they have).
 * Select / Accept calls, Options opens Call / Send message / Edit / Delete,
 * and Back closes the options, or the screen.
 */
@Component({
    selector: 'app-contact-details',
    standalone: true,
    templateUrl: './contact-details.component.html',
    styleUrl: './contact-details.component.scss',
    imports: [NavBarComponent, ModalComponent],
})
export class ContactDetailsComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    readonly contact = input.required<Contact>();

    readonly call = output<void>();
    readonly message = output<void>();
    readonly edit = output<void>();
    readonly remove = output<void>();
    /** Back was pressed on the details. */
    readonly closed = output<void>();

    protected readonly optionsOpen = signal(false);

    protected readonly fields = computed(() => {
        const contact = this.contact();
        return [
            { label: 'Surname', value: contactLastName(contact) },
            { label: 'First name', value: contactFirstName(contact) },
            { label: 'Phone', value: contact.phone },
        ].filter(field => field.value);
    });

    protected readonly options: ListItem[] = [
        { title: 'Call', actions: { select: () => this.call.emit() } },
        { title: 'Send message', actions: { select: () => this.message.emit() } },
        { title: 'Edit', actions: { select: () => this.edit.emit() } },
        { title: 'Delete', actions: { select: () => this.remove.emit() } },
    ];

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'contacts' || event.isLongPress) return;

            // The options (a modal) handle their own list keys; Back closes them.
            if (this.optionsOpen()) {
                if (event.id === 'back') this.optionsOpen.set(false);
                return;
            }

            if (event.id === 'option') {
                this.optionsOpen.set(true);
            } else if (event.id === 'select' || event.id === 'accept') {
                this.call.emit();
            } else if (event.id === 'back') {
                this.closed.emit();
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }
}
