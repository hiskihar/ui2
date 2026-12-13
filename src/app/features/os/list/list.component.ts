import { Component, OnDestroy, OnInit, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Subscription } from 'rxjs';
import { KeyboardService } from '../../../services/keyboard.service';
import { KeyEvent, PhoneKey } from '../../../models/keypress.models';

/** What a list item does when a phone key is pressed while it is selected. */
export type ListItemActions = Partial<Record<PhoneKey, () => void>>;

export interface ListItem {
    title: string;
    /** Image URL shown before the title. Items without one are title-only. */
    icon?: string;
    /** Smaller text under the title. Without it the title is centred vertically. */
    subtext?: string;
    /** Shown at the right end of the row, e.g. a setting's current value. */
    value?: string;
    /** Run on a short press of the given key while this item is selected, e.g. `{ select: open, accept: call }`. */
    actions?: ListItemActions;
    /** Same, for a long press. */
    longActions?: ListItemActions;
}

/**
 * A vertical list of selectable rows for the phone's screen.
 *
 * - Up / down move the selection and wrap around at the ends.
 * - Only `visibleCount` rows are shown; moving the selection past the last one
 *   scrolls the next item into view (and past the first one, the previous).
 * - Any other key runs the selected item's action for that key, if it has one.
 *   The list handles its own keys, so a view only needs to handle the keys
 *   that aren't about the list (like `back`).
 *
 * Only put it in views that exist while they are active (the OS renders one
 * app at a time), since it listens for keys for as long as it exists.
 */
@Component({
    selector: 'app-list',
    standalone: true,
    templateUrl: './list.component.html',
    styleUrl: './list.component.scss',
})
export class ListComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private sub!: Subscription;

    readonly items = input.required<ListItem[]>();
    /** How many rows fit on screen before the list scrolls. */
    readonly visibleCount = input(4);
    /** Set to false to make the list ignore keys, e.g. while a modal is on top of it. */
    readonly active = input(true);

    readonly selectedIndex = signal(0);
    /** Index of the first visible row. */
    readonly scrollOffset = signal(0);

    readonly visibleItems = computed(() =>
        this.items().slice(this.scrollOffset(), this.scrollOffset() + this.visibleCount()),
    );

    /** The scroll bar thumb, as fractions (0-1) of the track. */
    readonly thumb = computed(() => {
        const total = Math.max(this.items().length, 1);
        const visible = Math.min(this.visibleCount(), total);
        return { size: visible / total, start: this.scrollOffset() / total };
    });

    constructor() {
        // If the items change underneath the selection (e.g. one is deleted),
        // keep the selection and the scroll position valid.
        effect(() => {
            const total = this.items().length;
            untracked(() => this.select(Math.min(this.selectedIndex(), Math.max(total - 1, 0))));
        });
    }

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => this.handleKey(event));
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }

    private handleKey(event: KeyEvent) {
        if (!this.active()) return;

        switch (event.id) {
            case 'up':
                this.move(-1);
                return;
            case 'down':
                this.move(1);
                return;
        }

        const item = this.items()[this.selectedIndex()];
        const actions = event.isLongPress ? item?.longActions : item?.actions;
        actions?.[event.id]?.();
    }

    private move(step: number) {
        const total = this.items().length;
        if (total === 0) return;

        this.select((this.selectedIndex() + step + total) % total);
    }

    /** Selects an item and scrolls just far enough to keep it on screen. */
    private select(index: number) {
        const visible = this.visibleCount();
        const maxOffset = Math.max(this.items().length - visible, 0);
        let offset = this.scrollOffset();

        if (index < offset) {
            offset = index;
        } else if (index >= offset + visible) {
            offset = index - visible + 1;
        }

        this.selectedIndex.set(index);
        this.scrollOffset.set(Math.min(Math.max(offset, 0), maxOffset));
    }
}
