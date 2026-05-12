import { Directive, Output, EventEmitter, HostListener } from '@angular/core';

@Directive({
    selector: '[appLongPress]',
    standalone: true
})
export class LongPressDirective {
    @Output() shortPress = new EventEmitter<Event>();
    @Output() longPress = new EventEmitter<Event>();

    private timeout: any;
    private isLongPressing = false;

    @HostListener('mousedown', ['$event'])
    @HostListener('touchstart', ['$event'])
    onPress(event: Event) {
        this.isLongPressing = false;
        
        this.timeout = setTimeout(() => {
            this.isLongPressing = true;
            this.longPress.emit(event);
        }, 500);
    }

    @HostListener('mouseup', ['$event'])
    @HostListener('touchend', ['$event'])
    @HostListener('mouseleave', ['$event'])
    onRelease(event: Event) {
        clearTimeout(this.timeout);
        
        if (!this.isLongPressing && event.type !== 'mouseleave') {
            this.shortPress.emit(event);
        }
        
        this.isLongPressing = false;
    }
    
    @HostListener('click', ['$event'])
    onClick(event: Event) {
        event.preventDefault();
        event.stopPropagation();
    }
}