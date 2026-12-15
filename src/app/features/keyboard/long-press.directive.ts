// src/app/components/keyboard/long-press.directive.ts
import { Directive, Input, Output, EventEmitter, HostListener, ElementRef, inject } from '@angular/core';
import { PhoneKey } from '../../models/keypress.models';
import { AudioService } from '../../services/audio.service';
import { LockService } from '../../services/lock.service';

@Directive({
    selector: '[appLongPress]',
    standalone: true
})
export class LongPressDirective {
    private audioService = inject(AudioService);
    private lock = inject(LockService);
    private host = inject<ElementRef<HTMLElement>>(ElementRef);

    /** The button this is on. */
    get element(): HTMLElement {
        return this.host.nativeElement;
    }

    /** Which phone key this button is (lets the physical keyboard press it). */
    @Input('appLongPress') key: PhoneKey | '' = '';

    @Output() shortPress = new EventEmitter<Event>();
    @Output() longPress = new EventEmitter<Event>();
    @Output() extraLongPress = new EventEmitter<Event>();
    /** true when the key goes down, false when it is released or the press is cancelled. */
    @Output() pressChange = new EventEmitter<boolean>();

    private longPressTimeout: any;
    private extraLongPressTimeout: any;

    private isPressed = false;
    private longPressActive = false;
    private extraLongPressActive = false;

    @HostListener('mousedown', ['$event'])
    @HostListener('touchstart', ['$event'])
    onPress(event: Event) {
        if (event.type === 'touchstart') {
            event.preventDefault();
        }

        if (this.isPressed) return;

        this.isPressed = true;
        this.pressChange.emit(true);
        this.longPressActive = false;
        this.extraLongPressActive = false;

        // Enter doesn't trigger :active on a button, and neither does a touch
        // (touchstart is preventDefault-ed above), so mark every press ourselves
        // for the pressed styles (they match both :active and .pressed).
        this.host.nativeElement.classList.add('pressed');

        this.lock.wake(); // lights the screen (and keys) the moment a key goes down
        this.audioService.playKeyDown(this.key);

        this.longPressTimeout = setTimeout(() => {
            this.longPressActive = true;
            this.longPress.emit(event);

            this.extraLongPressTimeout = setTimeout(() => {
                this.extraLongPressActive = true;
                this.extraLongPress.emit(event);
            }, 2500);
        }, 500);
    }

    @HostListener('mouseup', ['$event'])
    @HostListener('touchend', ['$event'])
    @HostListener('mouseleave', ['$event'])
    @HostListener('blur', ['$event'])
    onRelease(event: Event) {
        if (!this.isPressed) return;

        // A press that ends by the pointer leaving or the key losing focus is
        // cancelled: it releases the key but doesn't count as a short press.
        const cancelled = event.type === 'mouseleave' || event.type === 'blur';

        this.isPressed = false;
        this.pressChange.emit(false);
        this.host.nativeElement.classList.remove('pressed');
        clearTimeout(this.longPressTimeout);
        clearTimeout(this.extraLongPressTimeout);

        this.audioService.playKeyUp(this.key);

        if (!this.longPressActive && !cancelled) {
            this.shortPress.emit(event);
        }

        this.longPressActive = false;
        this.extraLongPressActive = false;
    }

    /** Enter presses the focused key: keydown = press, keyup = release. */
    @HostListener('keydown.enter', ['$event'])
    onEnterDown(event: Event) {
        event.preventDefault(); // no synthetic click
        if ((event as KeyboardEvent).repeat) return; // holding Enter fires repeated keydowns
        this.onPress(event);
    }

    @HostListener('keyup.enter', ['$event'])
    onEnterUp(event: Event) {
        event.preventDefault();
        this.onRelease(event);
    }

    @HostListener('click', ['$event'])
    onClick(event: Event) {
        event.preventDefault();
        event.stopPropagation();
    }
}