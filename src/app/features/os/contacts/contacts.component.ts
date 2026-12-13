import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { Subscription } from 'rxjs';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { ListComponent, ListItem } from '../list/list.component';
import { ModalComponent } from '../modal/modal.component';
import { ContactEditComponent } from '../contact-edit/contact-edit.component';
import { ContactsService } from '../../../services/contacts.service';
import { MessagesService } from '../../../services/messages.service';
import { Contact } from '../../../models/contact.models';

@Component({
    selector: 'app-contacts',
    templateUrl: './contacts.component.html',
    styleUrl: './contacts.component.scss',
    standalone: true,
    imports: [NavBarComponent, ListComponent, ModalComponent, ContactEditComponent],
})
export class ContactsComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    private contactsService = inject(ContactsService);
    private messages = inject(MessagesService);

    /** The contact whose options are showing, if any. */
    protected readonly optionsFor = signal<Contact | null>(null);
    /** The contact being renamed, if any. */
    protected readonly editing = signal<Contact | null>(null);

    protected readonly contacts = computed<ListItem[]>(() =>
        this.contactsService.people().map(person => ({
            title: person.name,
            subtext: person.phone,
            actions: {
                select: () => console.log(`Opening details for ${person.name}`),
                accept: () => this.call(person),
                option: () => this.optionsFor.set(person),
            },
        })),
    );

    /** The Options (soft key) menu of the contact in `optionsFor`. */
    protected readonly contactOptions = computed<ListItem[]>(() => {
        const person = this.optionsFor();
        if (!person) return [];

        return [
            { title: 'Call', actions: { select: () => this.call(person) } },
            { title: 'Send message', actions: { select: () => this.messages.compose(person, 'contacts') } },
            { title: 'Edit', actions: { select: () => this.editing.set(person) } },
            { title: 'Delete', actions: { select: () => this.contactsService.remove(person) } },
        ];
    });

    protected rename(person: Contact, name: string) {
        this.contactsService.rename(person, name);
        this.editing.set(null);
    }

    private call(person: Contact) {
        this.osState.startCall(person);
    }

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'contacts') return;

            // The list handles up / down and the items' own actions.
            // While editing, the text field owns Back.
            if (event.id === 'back' && !this.editing()) {
                if (this.optionsFor()) {
                    this.optionsFor.set(null);
                } else {
                    this.osState.openApp('home');
                }
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }
}
