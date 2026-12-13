import { Component, computed, input, output } from '@angular/core';
import { ListComponent, ListItem, ListItemActions } from '../list/list.component';

/**
 * A sheet that slides up from the bottom of an app, just above the soft-key
 * bar, and is only as tall as its content. The rest of the app is dimmed.
 *
 * Put it inside the app's (position: relative) content area, below the title,
 * and render it only while it should be open:
 *
 *   @if (menuOpen()) {
 *     <app-modal [items]="options" title="Mom" (closed)="menuOpen.set(false)" />
 *   }
 *
 * - It shows its items in a list and handles up / down / the items' own keys.
 * - Running any item's action also emits `closed`.
 * - Closing with Back is up to the host (it knows its own Back behaviour), and
 *   the host should set `[active]="false"` on any list underneath so that it
 *   ignores keys meanwhile.
 */
@Component({
    selector: 'app-modal',
    standalone: true,
    imports: [ListComponent],
    templateUrl: './modal.component.html',
    styleUrl: './modal.component.scss',
})
export class ModalComponent {
    readonly items = input.required<ListItem[]>();
    readonly title = input<string>();
    /** Taller than this many rows and the list scrolls. */
    readonly maxRows = input(4);
    readonly closed = output<void>();

    protected readonly rows = computed(() => Math.min(this.items().length, this.maxRows()));

    /** The same items, but running an action also closes the modal. */
    protected readonly wrappedItems = computed<ListItem[]>(() =>
        this.items().map(item => ({
            ...item,
            actions: this.closing(item.actions),
            longActions: this.closing(item.longActions),
        })),
    );

    private closing(actions?: ListItemActions): ListItemActions | undefined {
        if (!actions) return undefined;

        return Object.fromEntries(
            Object.entries(actions).map(([key, run]) => [key, () => {
                run();
                this.closed.emit();
            }]),
        );
    }
}
