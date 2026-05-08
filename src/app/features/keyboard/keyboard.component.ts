import { Component, signal } from '@angular/core';
import { KeyValuePipe } from '@angular/common';
import { LongPressDirective } from './long-press.directive';

@Component({
	selector: 'app-keyboard',
	standalone: true,
	templateUrl: './keyboard.component.html',
	styleUrls: ['./keyboard.component.scss'],
	imports: [LongPressDirective, KeyValuePipe],
})
export class KeyboardComponent {
	symbols = {
		r1: [
			{'num': '1', 'alt': 'ꝏ'}, 
			{'num': '2', 'alt': 'abc'}, 
			{'num': '3', 'alt': 'def'},
		],
		r2: [
			{'num': '4', 'alt': 'ghi'}, 
			{'num': '5', 'alt': 'jkl'}, 
			{'num': '6', 'alt': 'mno'},
		],
		r3: [
			{'num': '7', 'alt': 'pqrs'}, 
			{'num': '8', 'alt': 'tuv'}, 
			{'num': '9', 'alt': 'wxyz'},
		],
		r4: [
			{'num': '*', 'alt': '+'}, 
			{'num': '0', 'alt': '‿'}, 
			{'num': '#', 'alt': '⇧'},
		],
	}

	onLongPress(key: string) {
		console.log(`Button ${key} was long-pressed!`);
	}

	onRegularClick(key: string) {
		console.log(`Button ${key} was clicked normally.`);
	}

	currentCombination = signal('');

	press = (key: string) => {
		console.log(key);
	}
}
