import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { KeyboardService } from '../../../services/keyboard.service';
import { OsStateService } from '../../../services/os-state.service';
import { Subscription } from 'rxjs';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { ListComponent, ListItem } from '../list/list.component';
import { ModalComponent } from '../modal/modal.component';
import { ContactEditComponent } from '../contact-edit/contact-edit.component';

@Component({
    selector: 'app-contacts',
    templateUrl: './contacts.component.html',
    styleUrl: './contacts.component.scss',
    standalone: true,
    imports: [NavBarComponent, ListComponent, ModalComponent, ContactEditComponent],
})
export class ContactsComponent implements OnInit, OnDestroy {
    private keyboardService = inject(KeyboardService);
    private osState = inject(OsStateService);
    private sub!: Subscription;

    // Placeholder contacts with hard-coded mock numbers: (XXX) 555 0100-0199.
    // Select opens the details, Accept (the green key) calls.
    private static readonly PEOPLE = [
        { name: 'Mom', phone: '(212) 555 0147' },
        { name: 'Dad', phone: '(310) 555 0108' },
        { name: 'Alex', phone: '(415) 555 0173' },
        { name: 'Brooke', phone: '(512) 555 0121' },
        { name: 'Casey', phone: '(617) 555 0192' },
        { name: 'Dana', phone: '(702) 555 0136' },
        { name: 'Eli', phone: '(818) 555 0165' },
        { name: 'Frankie', phone: '(904) 555 0119' },
    ];

    private readonly people = signal([...ContactsComponent.PEOPLE]);
    /** The contact whose options are showing, if any. */
    protected readonly optionsFor = signal<{ name: string; phone: string } | null>(null);
    /** The contact being renamed, if any. */
    protected readonly editing = signal<{ name: string; phone: string } | null>(null);

    protected readonly contacts = computed<ListItem[]>(() =>
        this.people().map(person => ({
            title: person.name,
            subtext: person.phone,
            actions: {
                select: () => console.log(`Opening details for ${person.name}`),
                accept: () => this.call(person),
                option: () => this.optionsFor.set(person),
            },
        })),
    );

    /** The Options (soft key) menu of the contact in `optionsFor`. */
    protected readonly contactOptions = computed<ListItem[]>(() => {
        const person = this.optionsFor();
        if (!person) return [];

        return [
            { title: 'Call', actions: { select: () => this.call(person) } },
            { title: 'Send message', actions: { select: () => console.log(`Messaging ${person.name}...`) } },
            { title: 'Edit', actions: { select: () => this.editing.set(person) } },
            { title: 'Delete', actions: { select: () => this.people.update(list => list.filter(p => p !== person)) } },
        ];
    });

    protected rename(person: { name: string; phone: string }, name: string) {
        this.people.update(list => list.map(p => (p === person ? { ...p, name } : p)));
        this.editing.set(null);
    }

    private call(person: { name: string; phone: string }) {
        this.osState.startCall(person);
    }

    ngOnInit() {
        this.sub = this.keyboardService.keyEvents$.subscribe(event => {
            if (this.osState.activeApp() !== 'contacts') return;

            // The list handles up / down and the items' own actions.
            // While editing, the text field owns Back.
            if (event.id === 'back' && !this.editing()) {
                if (this.optionsFor()) {
                    this.optionsFor.set(null);
                } else {
                    this.osState.openApp('home');
                }
            }
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }
}
