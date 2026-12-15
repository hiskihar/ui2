import { Component, OnDestroy, OnInit, computed, inject, input, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { Contact, contactTitle, contactSubtext } from '../../../models/contact.models';
import { ContactsService } from '../../../services/contacts.service';
import { KeyboardService, dismissesNotice } from '../../../services/keyboard.service';
import { MessagesService } from '../../../services/messages.service';
import { OsStateService } from '../../../services/os-state.service';
import { ListItem } from '../list/list.component';
import { ModalComponent } from '../modal/modal.component';
import { NoticeComponent } from '../notice/notice.component';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { TextFieldComponent } from '../text-field/text-field.component';

type Focus = 'to' | 'text';

/**
 * "New text message": who it's to, and the text. Up / down move between the
 * two. On the recipient, Select picks a contact; in the text, Select sends.
 * With a recipient already chosen (e.g. from a contact's options) it starts in
 * the text, ready to type.
 */
@Component({
    selector: 'app-message-compose',
    standalone: true,
    templateUrl: './message-compose.component.html',
    styleUrl: './message-compose.component.scss',
    imports: [NavBarComponent, TextFieldComponent, ModalComponent, NoticeComponent],
})
export class MessageComposeComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private contacts = inject(ContactsService);
    private messages = inject(MessagesService);
    private sub!: Subscription;

    /** The recipient to start with, if any. */
    readonly recipient = input<Contact | null>(null);

    protected readonly to = signal<Contact | null>(null);
    protected readonly text = signal('');
    protected readonly focus = signal<Focus>('to');
    protected readonly picking = signal(false);
    /** Showing "Message sent" (for 2 s, or until Back / Decline) before leaving. */
    protected readonly sent = signal(false);
    private sentTimer?: ReturnType<typeof setTimeout>;
    private releaseCapture?: () => void;

    protected readonly title = contactTitle;
    protected readonly subtext = contactSubtext;

    protected readonly choices = computed<ListItem[]>(() =>
        this.contacts.people().map(person => ({
            title: contactTitle(person),
            actions: {
                select: () => {
                    this.to.set(person);
                    this.focus.set('text');
                },
            },
        })),
    );

    ngOnInit() {
        this.to.set(this.recipient());
        this.focus.set(this.to() ? 'text' : 'to');

        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'messages') return;

            // The contact picker (a modal) handles its own keys; Back closes it.
            if (this.picking()) {
                if (event.id === 'back') this.picking.set(false);
                return;
            }
            if (event.isLongPress) return;

            switch (event.id) {
                case 'up':
                    this.focus.set('to');
                    break;
                case 'down':
                    this.focus.set('text');
                    break;
                case 'select':
                    this.select();
                    break;
                case 'back':
                    // In the text, Back belongs to the text field.
                    if (this.focus() === 'to') this.cancel();
                    break;
            }
        });
    }

    ngOnDestroy() {
        clearTimeout(this.sentTimer);
        this.releaseCapture?.();
        this.sub.unsubscribe();
    }

    protected cancel() {
        this.messages.finishCompose();
    }

    private select() {
        if (this.focus() === 'to') {
            if (this.contacts.people().length) this.picking.set(true);
            return;
        }

        const to = this.to();
        const text = this.text().trim();
        if (!to) {
            this.focus.set('to');
        } else if (text) {
            this.messages.send(to, text);
            this.showSent();
        }
    }

    /** A modal "Message sent": no key does anything else until it is gone. */
    private showSent() {
        this.sent.set(true);
        this.sentTimer = setTimeout(() => this.leave(), 2000);
        this.releaseCapture = this.keyboardService.capture(event => {
            if (dismissesNotice(event)) this.leave();
        });
    }

    private leave() {
        clearTimeout(this.sentTimer);
        this.releaseCapture?.();
        this.releaseCapture = undefined;
        this.messages.finishCompose();
    }
}
