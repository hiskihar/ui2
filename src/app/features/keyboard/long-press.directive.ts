// src/app/components/keyboard/long-press.directive.ts
import { Directive, Output, EventEmitter, HostListener, inject } from '@angular/core';
import { AudioService } from '../../services/audio.service';

@Directive({
    selector: '[appLongPress]',
    standalone: true
})
export class LongPressDirective {
    private audioService = inject(AudioService);

    @Output() shortPress = new EventEmitter<Event>();
    @Output() longPress = new EventEmitter<Event>();
    @Output() extraLongPress = new EventEmitter<Event>();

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
        this.longPressActive = false;
        this.extraLongPressActive = false;

        this.audioService.playKeyDown();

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
    onRelease(event: Event) {
        if (!this.isPressed) return;

        this.isPressed = false;
        clearTimeout(this.longPressTimeout);
        clearTimeout(this.extraLongPressTimeout);

        this.audioService.playKeyUp();

        if (!this.longPressActive && event.type !== 'mouseleave') {
            this.shortPress.emit(event);
        }

        this.longPressActive = false;
        this.extraLongPressActive = false;
    }

    @HostListener('click', ['$event'])
    onClick(event: Event) {
        event.preventDefault();
        event.stopPropagation();
    }
}