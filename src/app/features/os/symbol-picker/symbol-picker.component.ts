import { Component, OnDestroy, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { KeyboardService } from '../../../services/keyboard.service';
import { KeyEvent } from '../../../models/keypress.models';
import { SYMBOL_COLUMNS, SymbolCell, symbolGrid } from '../../../models/symbols';
import { NavBarComponent } from '../nav-bar/nav-bar.component';

/**
 * The symbol picker a text field opens with the * key: a grid of symbols in a
 * sheet above the soft-key bar, over a dimmed screen. The d-pad moves between
 * symbols, Select types the symbol (and closes the picker), Back closes it.
 *
 * While it is open it takes every key (KeyboardService.capture), so nothing
 * under it reacts. It draws its own soft-key labels over the app's. Put it
 * inside the app's `position: relative` content area.
 */
@Component({
    selector: 'app-symbol-picker',
    standalone: true,
    imports: [NavBarComponent],
    templateUrl: './symbol-picker.component.html',
    styleUrl: './symbol-picker.component.scss',
})
export class SymbolPickerComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private release?: () => void;

    /** Whether "new line" is offered. */
    readonly newline = input(false);

    readonly picked = output<string>();
    readonly closed = output<void>();

    protected readonly columns = SYMBOL_COLUMNS;
    protected readonly grid = computed(() => symbolGrid(this.newline()));

    protected readonly row = signal(0);
    protected readonly cell = signal(0);
    /** The grid column the cursor is in (kept while moving up and down). */
    private column = 0;

    ngOnInit() {
        this.release = this.keyboardService.capture(event => this.handleKey(event));
    }

    ngOnDestroy() {
        this.release?.();
    }

    private handleKey({ id, isLongPress }: KeyEvent) {
        if (isLongPress) return;

        switch (id) {
            case 'left':
            case 'right':
                this.moveAcross(id === 'left' ? -1 : 1);
                break;
            case 'up':
            case 'down':
                this.moveDown(id === 'up' ? -1 : 1);
                break;
            case 'select':
                this.picked.emit(this.grid()[this.row()][this.cell()].value);
                this.closed.emit();
                break;
            case 'back':
            case 'decline':
                this.closed.emit();
                break;
        }
    }

    private moveAcross(delta: number) {
        const cells = this.grid()[this.row()];
        const next = Math.min(Math.max(this.cell() + delta, 0), cells.length - 1);
        this.cell.set(next);
        this.column = this.startColumn(cells, next);
    }

    private moveDown(delta: number) {
        const rows = this.grid();
        const row = Math.min(Math.max(this.row() + delta, 0), rows.length - 1);
        if (row === this.row()) return;

        // The cell of the new row that covers the column we were in (or its last cell).
        const cells = rows[row];
        let start = 0;
        let found = cells.length - 1;
        for (let i = 0; i < cells.length; i++) {
            if (this.column < start + cells[i].span) { found = i; break; }
            start += cells[i].span;
        }
        this.row.set(row);
        this.cell.set(found);
    }

    private startColumn(cells: SymbolCell[], index: number): number {
        return cells.slice(0, index).reduce((sum, c) => sum + c.span, 0);
    }
}
