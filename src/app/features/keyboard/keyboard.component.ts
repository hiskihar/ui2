import { Component, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LongPressDirective } from './long-press.directive';
import { KeyboardService } from '../../services/keyboard.service';
import { PhoneKey } from '../../models/keypress.models';
import { OsStateService } from '../../services/os-state.service';

@Component({
	selector: 'app-keyboard',
	standalone: true,
	templateUrl: './keyboard.component.html',
	styleUrls: ['./keyboard.component.scss'],
	imports: [LongPressDirective],
})
export class KeyboardComponent {
	private platformId = inject(PLATFORM_ID);
	private osState = inject(OsStateService);
	private keyboardService = inject(KeyboardService);

	keyboardButtons: { name: string; num: PhoneKey; alt: string }[] = [
		{'name': 'one',   'num': '1', 'alt': 'ꝏ'   }, 
		{'name': 'two',   'num': '2', 'alt': 'abc' }, 
		{'name': 'three', 'num': '3', 'alt': 'def' },

		{'name': 'four',  'num': '4', 'alt': 'ghi' }, 
		{'name': 'five',  'num': '5', 'alt': 'jkl' }, 
		{'name': 'six',   'num': '6', 'alt': 'mno' },

		{'name': 'seven', 'num': '7', 'alt': 'pqrs'}, 
		{'name': 'eight', 'num': '8', 'alt': 'tuv' }, 
		{'name': 'nine',  'num': '9', 'alt': 'wxyz'},

		{'name': 'star',  'num': '*', 'alt': '+'   }, 
		{'name': 'zero',  'num': '0', 'alt': '␣'   }, 
		{'name': 'hash',  'num': '#', 'alt': '⇧'   },
	];
	
	onShortPress(keyId: PhoneKey) {
		this.keyboardService.emitKey({ id: keyId, isLongPress: false, timestamp: Date.now() });
	}

	onLongPress(keyId: PhoneKey) {
		this.keyboardService.emitKey({ id: keyId, isLongPress: true, timestamp: Date.now() });
	}

	onExtraLongPress() {
		console.log("OS is shutting down...");
		this.osState.powerOff();
	}

	currentCombination = signal('');

	press = (key: string) => {
		console.log(key);
	}
}