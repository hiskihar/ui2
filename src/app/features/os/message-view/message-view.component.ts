import { Component, ElementRef, OnDestroy, OnInit, afterNextRender, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { contactTitle } from '../../../models/contact.models';
import { KeyboardService } from '../../../services/keyboard.service';
import { SentMessage } from '../../../services/messages.service';
import { OsStateService } from '../../../services/os-state.service';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

/** How many lines of text the screen shows at once. */
const VISIBLE_LINES = 9;
/** How many lines one press of up / down scrolls. */
const SCROLL_LINES = 3;

/**
 * Shows one message: the contact (or number) as the title, then the text.
 * A long message scrolls a few lines at a time with up / down, and gets a
 * scroll bar like the lists do. Back closes it.
 */
@Component({
    selector: 'app-message-view',
    standalone: true,
    templateUrl: './message-view.component.html',
    styleUrl: './message-view.component.scss',
    imports: [NavBarComponent],
})
export class MessageViewComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    readonly message = input.required<SentMessage>();
    /** Back was pressed. */
    readonly closed = output<void>();

    protected readonly title = computed(() => contactTitle(this.message().to));

    private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

    /** The first visible line, and how many lines the text takes in all. */
    protected readonly firstLine = signal(0);
    private readonly totalLines = signal(VISIBLE_LINES);

    protected readonly maxFirstLine = computed(() => Math.max(this.totalLines() - VISIBLE_LINES, 0));

    /** The scroll bar thumb as fractions (0-1) of the track; null when it all fits. */
    protected readonly thumb = computed(() => {
        const total = this.totalLines();
        if (total <= VISIBLE_LINES) return null;
        return { size: VISIBLE_LINES / total, start: this.firstLine() / total };
    });

    constructor() {
        // The line height is a CSS length, so count the lines by measuring.
        afterNextRender(() => {
            const el = this.content().nativeElement;
            const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
            this.totalLines.set(Math.max(Math.round(el.scrollHeight / lineHeight), 1));
        });
    }

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'messages' || event.isLongPress) return;

            if (event.id === 'down') {
                this.scrollBy(SCROLL_LINES);
            } else if (event.id === 'up') {
                this.scrollBy(-SCROLL_LINES);
            } else if (event.id === 'back') {
                this.closed.emit();
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }

    private scrollBy(lines: number) {
        this.firstLine.update(line => Math.min(Math.max(line + lines, 0), this.maxFirstLine()));
    }
}
