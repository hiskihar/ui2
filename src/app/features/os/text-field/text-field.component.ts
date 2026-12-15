import { Component, OnDestroy, OnInit, computed, effect, inject, input, model, output, signal, untracked } from '@angular/core';
import { Subscription } from 'rxjs';
import { KeyboardService } from '../../../services/keyboard.service';
import { KeyEvent } from '../../../models/keypress.models';
import { CaseMode, T9Engine } from '../../../models/t9';
import { SymbolPickerComponent } from '../symbol-picker/symbol-picker.component';
import { TextModeService } from '../../../services/text-mode.service';

/** How long a typed character stays changeable by pressing the same key again. */
const COMMIT_MS = 1000;

const CASE_LABELS: Record<CaseMode, string> = { lower: 'abc', capitalized: 'Abc', upper: 'ABC' };

/**
 * A text box for the phone's screen, typed into with the number keys (see
 * models/t9.ts for how they work).
 *
 * Use it wherever text can be typed. It listens for keys for as long as it
 * exists and is `active`:
 *
 * - 0-9: type (press again to cycle through the key's characters); long press
 *   types the digit itself.
 * - #: lowercase > Capitalized > ALL CAPS. Long press types "#".
 * - *: opens the symbol picker (see SymbolPickerComponent; the host area must be
 *   `position: relative`). Long press types "*".
 * - Left / right: move the cursor.
 * - Back: deletes a character; long press deletes everything. On an empty
 *   field it emits `exit` instead, so the host can leave the screen. A host
 *   with a field in it should therefore leave Back to the field.
 *
 * `text` is two-way bound but is only read when the field is created; changing
 * it from outside afterwards doesn't update the field.
 */
@Component({
    selector: 'app-text-field',
    standalone: true,
    imports: [SymbolPickerComponent],
    host: { '[class.inactive]': '!active()', '[class.numeric]': 'numeric()' },
    templateUrl: './text-field.component.html',
    styleUrl: './text-field.component.scss',
})
export class TextFieldComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private sub!: Subscription;
    private commitTimer?: ReturnType<typeof setTimeout>;
    private engine = new T9Engine();
    private textMode = inject(TextModeService);

    readonly text = model('');
    readonly active = input(true);
    /** Whether key 0 can type a new line. */
    readonly multiline = input(false);
    readonly maxLength = input<number>();
    /** Digits only: every press (short or long) types the digit itself; other keys do nothing. */
    readonly numeric = input(false);
    readonly initialCase = input<CaseMode>('capitalized');

    protected readonly pickingSymbol = signal(false);
    readonly exit = output<void>();

    /** A snapshot of the engine for the template. */
    private readonly snapshot = signal({ text: '', cursor: 0, pending: false, caseMode: 'capitalized' as CaseMode });

    protected readonly before = computed(() => {
        const { text, cursor, pending } = this.snapshot();
        return text.slice(0, pending ? cursor - 1 : cursor);
    });
    /** The character that can still be changed by pressing the same key. */
    protected readonly pendingChar = computed(() => {
        const { text, cursor, pending } = this.snapshot();
        return pending ? text.slice(cursor - 1, cursor) : '';
    });
    protected readonly after = computed(() => this.snapshot().text.slice(this.snapshot().cursor));
    protected readonly caseLabel = computed(() => CASE_LABELS[this.snapshot().caseMode]);

    constructor() {
        // The status bar shows this field's case while it is the one being typed into.
        effect(() => {
            if (this.active() && !this.numeric()) {
                this.textMode.show(this, this.caseLabel());
            } else {
                this.textMode.hide(this);
            }
        });

        // Losing the focus accepts the character being typed.
        effect(() => {
            if (!this.active()) {
                untracked(() => {
                    clearTimeout(this.commitTimer);
                    this.engine.commit();
                    this.refresh();
                });
            }
        });
    }

    ngOnInit() {
        this.engine = new T9Engine(this.text(), {
            caseMode: this.initialCase(),
            allowNewline: this.multiline(),
            maxLength: this.maxLength(),
        });
        this.refresh();

        this.sub = this.keyboardService.keyEvents$.subscribe(event => this.handleKey(event));
    }

    ngOnDestroy() {
        this.textMode.hide(this);
        clearTimeout(this.commitTimer);
        this.sub.unsubscribe();
    }

    private handleKey({ id, isLongPress }: KeyEvent) {
        if (!this.active()) return;

        if (this.numeric()) {
            if (id.length !== 1 || id < '0' || id > '9') {
                // Only digits, Back and the cursor keys do anything here.
                if (id === '*' || id === '#') return;
            } else {
                this.engine.typeLiteral(id);
                this.refresh();
                this.text.set(this.engine.text);
                return;
            }
        }

        if (id >= '0' && id <= '9' && id.length === 1) {
            isLongPress ? this.engine.typeLiteral(id) : this.engine.pressKey(id);
        } else if (id === '*') {
            if (!isLongPress) {
                this.engine.commit();
                this.pickingSymbol.set(true);
            } else {
                this.engine.typeLiteral('*');
            }
        } else if (id === '#') {
            isLongPress ? this.engine.typeLiteral('#') : this.engine.toggleCase();
        } else if (id === 'left' || id === 'right') {
            if (isLongPress) return;
            this.engine.moveCursor(id === 'left' ? -1 : 1);
        } else if (id === 'back') {
            if (this.engine.isEmpty) {
                this.exit.emit();
                return;
            }
            isLongPress ? this.engine.clear() : this.engine.backspace();
        } else {
            return;
        }

        this.refresh();
        this.text.set(this.engine.text);

        // Accept the pending character after a pause, so the same key starts a new one.
        clearTimeout(this.commitTimer);
        if (this.engine.hasPending) {
            this.commitTimer = setTimeout(() => {
                this.engine.commit();
                this.refresh();
            }, COMMIT_MS);
        }
    }

    protected insertSymbol(symbol: string) {
        this.engine.typeLiteral(symbol);
        this.refresh();
        this.text.set(this.engine.text);
    }

    private refresh() {
        const { text, cursor, hasPending, caseMode } = this.engine;
        this.snapshot.set({ text, cursor, pending: hasPending, caseMode });
    }
}
