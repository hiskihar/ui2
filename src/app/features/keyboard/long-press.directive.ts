import { Directive, Output, EventEmitter, HostListener } from '@angular/core';

@Directive({
    selector: '[appLongPress]',
    standalone: true
})
export class LongPressDirective {
    @Output() shortPress = new EventEmitter<Event>();
    @Output() longPress = new EventEmitter<Event>();
    @Output() extraLongPress = new EventEmitter<Event>();

    private longPressTimeout: any;
    private extraLongPressTimeout: any;
    
    private longPressActive = false;
    private extraLongPressActive = false;

    @HostListener('mousedown', ['$event'])
    @HostListener('touchstart', ['$event'])
    onPress(event: Event) {
        this.longPressActive = false;
        this.extraLongPressActive = false;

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
        clearTimeout(this.longPressTimeout);
        clearTimeout(this.extraLongPressTimeout);
        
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