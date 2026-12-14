import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { KeyboardService, dismissesNotice } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { Subscription } from 'rxjs';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { ListComponent, ListItem } from '../list/list.component';
import { ModalComponent } from '../modal/modal.component';
import { ContactEditComponent } from '../contact-edit/contact-edit.component';
import { ContactsService } from '../../../services/contacts.service';
import { MessagesService } from '../../../services/messages.service';
import { ContactAddComponent } from '../contact-add/contact-add.component';
import { ContactDetailsComponent } from '../contact-details/contact-details.component';
import { NoticeComponent } from '../notice/notice.component';
import { Contact, contactSubtext, contactTitle } from '../../../models/contact.models';

@Component({
    selector: 'app-contacts',
    templateUrl: './contacts.component.html',
    styleUrl: './contacts.component.scss',
    standalone: true,
    imports: [NavBarComponent, ListComponent, ModalComponent, ContactEditComponent, ContactAddComponent, ContactDetailsComponent, NoticeComponent],
})
export class ContactsComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    private contactsService = inject(ContactsService);
    protected messages = inject(MessagesService);

    /** The contact whose options are showing, if any. */
    protected readonly optionsFor = signal<Contact | null>(null);
    /** The contact being renamed, if any. */
    protected readonly editing = signal<Contact | null>(null);
    /** The contact whose details are open, if any. */
    protected readonly details = signal<Contact | null>(null);
    /** Whether the New contact screen is open. */
    protected readonly adding = signal(false);
    /** The number the New contact screen starts with, when it was opened from the dialer. */
    protected readonly prefill = signal('');
    /** A short message over the list (e.g. "Nothing to save"), if any. */
    protected readonly notice = signal<string | null>(null);
    private noticeTimer?: ReturnType<typeof setTimeout>;
    private releaseCapture?: () => void;
    protected readonly title = contactTitle;

    protected readonly contacts = computed<ListItem[]>(() =>
        this.contactsService.people().map(person => ({
            title: contactTitle(person),
            subtext: contactSubtext(person),
            actions: {
                select: () => this.details.set(person),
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
            { title: 'Add new', actions: { select: () => this.adding.set(true) } },
            { title: 'Delete', actions: { select: () => this.contactsService.remove(person) } },
        ];
    });

    protected added(saved: boolean) {
        this.adding.set(false);
        this.prefill.set('');
        if (!saved) this.showNotice('Nothing to save');
    }

    private showNotice(text: string) {
        this.hideNotice();
        this.notice.set(text);
        this.noticeTimer = setTimeout(() => this.hideNotice(), 2000);
        // A modal: no key does anything else until it is gone; Back / Decline dismiss it.
        this.releaseCapture = this.keyboardService.capture(event => {
            if (dismissesNotice(event)) this.hideNotice();
        });
    }

    private hideNotice() {
        this.notice.set(null);
        clearTimeout(this.noticeTimer);
        this.releaseCapture?.();
        this.releaseCapture = undefined;
    }

    protected rename(person: Contact, name: string) {
        const renamed = this.contactsService.rename(person, name);
        if (this.details() === person) this.details.set(renamed);
        this.editing.set(null);
    }

    protected remove(person: Contact) {
        this.contactsService.remove(person);
        this.details.set(null);
    }

    protected call(person: Contact) {
        this.osState.startCall(person);
    }

    ngOnInit() {
        const number = this.contactsService.takePendingNumber();
        if (number) {
            this.prefill.set(number);
            this.adding.set(true);
        }

        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'contacts') return;

            // The list handles up / down and the items' own actions.
            // While editing, the text field owns Back.
            if (event.id === 'back' && !this.editing() && !this.adding() && !this.details()) {
                if (this.optionsFor()) {
                    this.optionsFor.set(null);
                } else {
                    this.osState.openApp('home');
                }
            }
        });
    }

    ngOnDestroy() {
        this.hideNotice();
        this.sub.unsubscribe();
    }
}
