import { Injectable, inject, signal } from '@angular/core';
import { Contact } from '../models/contact.models';
import { AppState, OsStateService } from './os-state.service';

export interface SentMessage {
    to: Contact;
    text: string;
    sentAt: Date;
}

/** A request to show the "New text message" screen. */
export interface ComposeRequest {
    /** Who it's to; null lets the user pick. */
    recipient: Contact | null;
    /** Where to go when the message is sent or cancelled. */
    returnTo: AppState;
}

/**
 * Text messages. Sending is pretend: the message is just remembered (until the
 * page is reloaded) and shown in the Messages app.
 */
@Injectable({
    providedIn: 'root'
})
export class MessagesService {
    private osState = inject(OsStateService);

    private readonly _sent = signal<SentMessage[]>([]);
    /** Sent messages, newest first. */
    readonly sent = this._sent.asReadonly();

    readonly composing = signal<ComposeRequest | null>(null);

    /** Where Back on the message list goes: the Menu, unless something else opened the app (see openList). */
    listReturnTo: AppState = 'menu';

    /** Opens the Messages app on its list, with Back returning to `returnTo`. */
    openList(returnTo: AppState) {
        this.listReturnTo = returnTo;
        this.osState.openApp('messages');
    }

    /** Opens the Messages app on the "New text message" screen. */
    compose(recipient: Contact | null = null, returnTo: AppState = 'messages') {
        this.composing.set({ recipient, returnTo });
        this.osState.openApp('messages');
    }

    /** Remembers the message. The compose screen then shows "Message sent" and calls finishCompose(). */
    send(to: Contact, text: string) {
        console.log(`Sending message to ${to.name} at ${to.phone}: ${text}`);
        this._sent.update(list => [{ to, text, sentAt: new Date() }, ...list]);
    }

    /** Leaves the compose screen (after sending, or when cancelled). */
    finishCompose() {
        const request = this.composing();
        this.composing.set(null);
        if (request) this.osState.openApp(request.returnTo);
    }
}
