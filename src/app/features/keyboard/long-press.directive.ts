import { Directive, EventEmitter, HostListener, Output, Input } from '@angular/core';

@Directive({
  selector: '[appLongPress]',
  standalone: true
})
export class LongPressDirective {
  @Output() appLongPress = new EventEmitter<Event>();
  
  @Input() pressDuration: number = 500;

  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private isLongPressing = false;

  @HostListener('mousedown', ['$event'])
  @HostListener('touchstart', ['$event'])
  onPressStart(event: Event) {
    this.isLongPressing = false;

    this.timeoutId = setTimeout(() => {
      this.isLongPressing = true;
      this.appLongPress.emit(event);
    }, this.pressDuration);
  }

  @HostListener('mouseup')
  @HostListener('mouseleave')
  @HostListener('touchend')
  @HostListener('touchcancel')
  onPressEnd() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  @HostListener('click', ['$event'])
  onClick(event: Event) {
    if (this.isLongPressing) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
}