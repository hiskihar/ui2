import { Injectable, signal } from '@angular/core';
import { Contact } from '../models/contact.models';

/**
 * The phone book, shared by every app that needs contacts (Contacts, Messages).
 * Placeholder data with hard-coded mock numbers: (XXX) 555 0100-0199. It isn't
 * saved anywhere, so changes last until the page is reloaded.
 */
@Injectable({
    providedIn: 'root'
})
export class ContactsService {
    private readonly _people = signal<Contact[]>([
        { name: 'Mom', phone: '(212) 555 0147', answerChance: 0.99 },
        { name: 'Dad', phone: '(310) 555 0108', answerChance: 0.85 },
        { name: 'Alex', phone: '(415) 555 0173', answerChance: 0.7 },
        { name: 'Brooke', phone: '(512) 555 0121', answerChance: 0.6 },
        { name: 'Casey', phone: '(617) 555 0192', answerChance: 0.5 },
        { name: 'Dana', phone: '(702) 555 0136', answerChance: 0.8 },
        { name: 'Eli', phone: '(818) 555 0165', answerChance: 0.3 },
        { name: 'Frankie', phone: '(904) 555 0119', answerChance: 0.65 },
    ]);

    readonly people = this._people.asReadonly();

    /** A number for the New contact screen to start with (set by the dialer, taken once by Contacts). */
    private pendingNumber: string | null = null;

    /** Asks Contacts to open the New contact screen with this number filled in. */
    prefillNewContact(number: string) {
        this.pendingNumber = number;
    }

    takePendingNumber(): string | null {
        const number = this.pendingNumber;
        this.pendingNumber = null;
        return number;
    }

    /** Gives a contact a new phone number. */
    setPhone(contact: Contact, phone: string) {
        this._people.update(list => list.map(c => (c === contact ? { ...c, phone } : c)));
    }

    /** Adds a contact. Any of the three can be empty. */
    add(firstName: string, lastName: string, phone: string): Contact {
        const contact: Contact = {
            name: [firstName, lastName].map(part => part.trim()).filter(Boolean).join(' '),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            phone: phone.trim(),
            answerChance: 0.3 + Math.random() * 0.6, // placeholder: whoever it is, they may or may not pick up
        };
        this._people.update(list => [...list, contact]);
        return contact;
    }

    /** Renames a contact (the new name counts as the first name). Returns the updated contact. */
    rename(contact: Contact, name: string): Contact {
        const renamed: Contact = { ...contact, name, firstName: undefined, lastName: undefined };
        this._people.update(list => list.map(c => (c === contact ? renamed : c)));
        return renamed;
    }

    remove(contact: Contact) {
        this._people.update(list => list.filter(c => c !== contact));
    }
}
