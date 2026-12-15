import { SettingsService } from '../../../services/settings.service';
import { AudioService } from '../../../services/audio.service';
import { wallpaperUrl } from '../../../models/theme.models';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { DialerService } from '../../../services/dialer.service';
import { ContactsService } from '../../../services/contacts.service';
import { MessagesService } from '../../../services/messages.service';
import { Contact, contactTitle } from '../../../models/contact.models';
import { Subscription } from 'rxjs';
import { NavBarComponent } from '../../os/nav-bar/nav-bar.component';
import { ListItem } from '../list/list.component';
import { ModalComponent } from '../modal/modal.component';
import { DialModalComponent } from '../dial-modal/dial-modal.component';

/** Chance that a number that isn't in the phone book picks up. */
const UNKNOWN_ANSWER_CHANCE = 0.5;

/**
 * The home screen. Select opens the menu, Option the contacts and Back the messages. Typing any number key (0-9, * or #) opens the number modal
 * (see DialerService): Save starts a new contact with the number, Options
 * offers Add to contact / Send message / Call, Accept calls it, and Clear (Back)
 * deletes one digit at a time and closes the modal when none is left.
 */
@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss',
    standalone: true,
    imports: [NavBarComponent, ModalComponent, DialModalComponent],
})
export class HomeComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private contacts = inject(ContactsService);
    private messages = inject(MessagesService);
    protected dialer = inject(DialerService);
    private settings = inject(SettingsService);
    private audio = inject(AudioService);

    protected readonly wallpaper = computed(() => wallpaperUrl(this.settings.theme()));
    private sub!: Subscription;

    protected readonly optionsOpen = signal(false);
    /** Choosing which contact to give the number to. */
    protected readonly picking = signal(false);

    protected readonly dialOptions = computed<ListItem[]>(() => [
        { title: 'Add to contact', actions: { select: () => this.picking.set(true) } },
        { title: 'Send message', actions: { select: () => this.messages.compose(this.dialedContact(), 'home') } },
        { title: 'Call', actions: { select: () => this.call() } },
    ]);

    protected readonly contactChoices = computed<ListItem[]>(() =>
        this.contacts.people().map(person => ({
            title: contactTitle(person),
            actions: { select: () => this.addTo(person) },
        })),
    );

    /** The dialled number as a contact with no name. */
    private dialedContact(): Contact {
        return { name: '', phone: this.dialer.number(), answerChance: UNKNOWN_ANSWER_CHANCE };
    }

    private call() {
        this.osState.startCall(this.dialedContact());
    }

    private addTo(person: Contact) {
        this.contacts.setPhone(person, this.dialer.number());
        this.dialer.clear();
        this.optionsOpen.set(false);
        this.picking.set(false);
    }

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'home') return;

            if (this.dialer.number()) {
                this.onDialKey(event.id, event.isLongPress);
                return;
            }

            if (event.id.length === 1 && (event.id >= '0' && event.id <= '9' || event.id === '*' || event.id === '#')) {
                this.dialer.append(event.id);
                this.audio.playDial(event.id);
                return;
            }

            if (event.id === 'select' && !event.isLongPress) {
                this.osState.openApp('menu');
            }

            if (event.id === 'option' && !event.isLongPress) {
                this.osState.openApp('contacts');
            }

            if (event.id === 'back' && !event.isLongPress) {
                this.messages.openList('home');
            }
        });
    }

    private onDialKey(id: string, isLongPress: boolean) {
        // Decline closes whatever is open (the other apps just go home).
        if (id === 'decline') {
            this.picking.set(false);
            this.optionsOpen.set(false);
            this.dialer.clear();
            return;
        }

        // The modals on top handle their own list keys; Back closes them.
        if (this.picking()) {
            if (id === 'back') this.picking.set(false);
            return;
        }
        if (this.optionsOpen()) {
            if (id === 'back') this.optionsOpen.set(false);
            return;
        }

        if (id.length === 1 && (id >= '0' && id <= '9' || id === '*' || id === '#')) {
            this.dialer.append(id);
            this.audio.playDial(id);
        } else if (isLongPress) {
            return;
        } else if (id === 'back') {
            this.dialer.backspace();
        } else if (id === 'accept') {
            this.call();
        } else if (id === 'option') {
            this.optionsOpen.set(true);
        } else if (id === 'select') {
            this.contacts.prefillNewContact(this.dialer.number());
            this.osState.openApp('contacts');
        }
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
        this.dialer.clear();
    }
}
