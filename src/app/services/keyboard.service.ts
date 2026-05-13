
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { KeyEvent } from '../models/keypress.models';

@Injectable({
    providedIn: 'root'
})
export class KeyboardService {
    private keyStream = new Subject<KeyEvent>();
    
    keyEvents$ = this.keyStream.asObservable();

    emitKey(event: KeyEvent) {
        this.keyStream.next(event);
    }
}