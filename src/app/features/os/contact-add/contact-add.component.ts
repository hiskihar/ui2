import { Component, OnDestroy, OnInit, inject, input, output, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { ContactsService } from '../../../services/contacts.service';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { TextFieldComponent } from '../text-field/text-field.component';

type Field = 'last' | 'first' | 'phone';
const FIELDS: Field[] = ['last', 'first', 'phone'];

/**
 * "New contact": last name, first name and phone number. Up / down move
 * between the fields, Select saves, and Back deletes a character (or leaves
 * when the field is empty). No field is required; saving with all of them
 * empty saves nothing.
 */
@Component({
    selector: 'app-contact-add',
    standalone: true,
    templateUrl: './contact-add.component.html',
    styleUrl: './contact-add.component.scss',
    imports: [NavBarComponent, TextFieldComponent],
})
export class ContactAddComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private contacts = inject(ContactsService);
    private sub!: Subscription;

    /** A number to start with in the phone field (from the dialer). */
    readonly phoneNumber = input('');

    /** Emits when the screen is done: true if a contact was saved, false if there was nothing to save. */
    readonly done = output<boolean>();
    /** Emits when the user backs out. */
    readonly cancelled = output<void>();

    protected readonly last = signal('');
    protected readonly first = signal('');
    protected readonly phone = signal('');
    protected readonly focus = signal<Field>('last');

    protected readonly focusedText = () => this[this.focus()]();

    ngOnInit() {
        this.phone.set(this.phoneNumber());

        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'contacts' || event.isLongPress) return;

            // Back belongs to the focused text field (it emits `exit` when empty).
            if (event.id === 'up' || event.id === 'down') {
                const index = FIELDS.indexOf(this.focus()) + (event.id === 'up' ? -1 : 1);
                this.focus.set(FIELDS[Math.min(Math.max(index, 0), FIELDS.length - 1)]);
            } else if (event.id === 'select') {
                this.save();
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }

    private save() {
        const [first, last, phone] = [this.first().trim(), this.last().trim(), this.phone().trim()];

        if (!first && !last && !phone) {
            this.done.emit(false);
            return;
        }

        this.contacts.add(first, last, phone);
        this.done.emit(true);
    }
}
