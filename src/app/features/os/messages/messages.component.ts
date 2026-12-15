import { Component, computed, inject, signal, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { MessagesService, SentMessage } from '../../../services/messages.service';
import { ListComponent, ListItem } from '../list/list.component';
import { MessageViewComponent } from '../message-view/message-view.component';
import { MessageComposeComponent } from '../message-compose/message-compose.component';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

/** 24-hour clock time, like the status bar: 09:05. */
function formatTime(date: Date): string {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/**
 * The Messages app: "New message" and the messages sent so far. It also hosts
 * the "New text message" screen, which other apps can open directly
 * (MessagesService.compose).
 */
import { contactTitle } from '../../../models/contact.models';

@Component({
    selector: 'app-messages',
    templateUrl: './messages.component.html',
    styleUrl: './messages.component.scss',
    standalone: true,
    imports: [NavBarComponent, ListComponent, MessageComposeComponent, MessageViewComponent],
})
export class MessagesComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    protected messages = inject(MessagesService);
    private sub!: Subscription;

    /** The message being read, if any. */
    protected readonly viewing = signal<SentMessage | null>(null);

    protected readonly items = computed<ListItem[]>(() => [
        { title: 'New message', actions: { select: () => this.messages.compose(null, 'messages') } },
        ...this.messages.sent().map(message => ({
            title: `To ${contactTitle(message.to)}`,
            subtext: message.text,
            value: formatTime(message.sentAt),
            actions: { select: () => this.viewing.set(message) },
        })),
    ]);

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'messages') return;

            // While composing or reading, those screens own Back.
            if (event.id === 'back' && !this.messages.composing() && !this.viewing()) {
                this.osState.openApp(this.messages.listReturnTo);
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
        // Leaving the app (e.g. with the red key) abandons a message being written.
        this.messages.composing.set(null);
        this.messages.listReturnTo = 'menu';
    }
}
