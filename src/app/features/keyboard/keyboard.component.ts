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
	keyboardButtons = [
		{'name': 'one', 'num': '1', 'alt': 'ꝏ'}, 
		{'name': 'two', 'num': '2', 'alt': 'abc'}, 
		{'name': 'three', 'num': '3', 'alt': 'def'},

		{'name': 'four', 'num': '4', 'alt': 'ghi'}, 
		{'name': 'five', 'num': '5', 'alt': 'jkl'}, 
		{'name': 'six', 'num': '6', 'alt': 'mno'},

		{'name': 'seven', 'num': '7', 'alt': 'pqrs'}, 
		{'name': 'eight', 'num': '8', 'alt': 'tuv'}, 
		{'name': 'nine', 'num': '9', 'alt': 'wxyz'},

		{'name': 'star', 'num': '*', 'alt': '+'}, 
		{'name': 'zero', 'num': '0', 'alt': '‿'}, 
		{'name': 'hash', 'num': '#', 'alt': '⇧'},
	];
	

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
