import { Component, OnDestroy, OnInit, inject, input, output, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { TextFieldComponent } from '../text-field/text-field.component';

/**
 * Renaming a contact. Type with the number keys, Select saves, and Back
 * deletes a character (or cancels when the name is empty).
 */
@Component({
    selector: 'app-contact-edit',
    standalone: true,
    templateUrl: './contact-edit.component.html',
    styleUrl: './contact-edit.component.scss',
    imports: [NavBarComponent, TextFieldComponent],
})
export class ContactEditComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    readonly name = input.required<string>();
    readonly saved = output<string>();
    readonly cancelled = output<void>();

    protected readonly draft = signal('');

    ngOnInit() {
        this.draft.set(this.name());

        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'contacts') return;

            // Back belongs to the text field (it emits `exit` when there's nothing to delete).
            if (event.id === 'select' && !event.isLongPress && this.draft().trim()) {
                this.saved.emit(this.draft().trim());
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }
}
