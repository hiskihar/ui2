import { Component, HostListener, computed, signal, inject, viewChildren, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LongPressDirective } from './long-press.directive';
import { KeyboardService } from '../../services/keyboard.service';
import { PhoneKey } from '../../models/keypress.models';
import { phoneKeyFor } from '../../models/physical-keymap';
import { ARROW_DIRECTIONS, KEY_NAVIGATION } from '../../models/keyboard-navigation';
import { OsStateService } from '../../services/os-state.service';
import { BacklightService } from '../../services/backlight.service';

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
	protected backlight = inject(BacklightService);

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
	
	// --- Physical keyboard -------------------------------------------------
	// A physical key presses the on-screen key it maps to (see
	// models/physical-keymap.ts) through that key's own LongPressDirective, so
	// short/long press timing, sounds and the pressed look match the mouse.

	private buttons = viewChildren(LongPressDirective);

	// --- Keyboard-only navigation ------------------------------------------
	// The phone keyboard is a single tab stop (a "roving tabindex"): Tab lands
	// on the Select key, the arrow keys move between the keys (see
	// models/keyboard-navigation.ts), and Tab again leaves the keyboard for
	// the next element on the page instead of stepping to another key.

	/** The key that is the keyboard's tab stop: the one last focused, Select after the focus has left. */
	private readonly current = signal<PhoneKey>('select');

	tabIndexOf(key: PhoneKey): number {
		return this.current() === key ? 0 : -1;
	}

	onFocusIn(event: FocusEvent) {
		const key = this.buttonFor(event.target)?.key;
		if (key) this.current.set(key);
	}

	onFocusOut(event: FocusEvent) {
		const keyboard = event.currentTarget as HTMLElement;
		const next = event.relatedTarget;
		if (!(next instanceof Node && keyboard.contains(next))) {
			this.current.set('select'); // the next Tab into the keyboard starts at Select again
		}
	}

	private buttonFor(target: EventTarget | null): LongPressDirective | undefined {
		return this.buttons().find(b => b.element === target);
	}
	/** Physical keys currently held (by KeyboardEvent.code) and the button each is pressing. */
	private held = new Map<string, LongPressDirective>();

	@HostListener('window:keydown', ['$event'])
	onWindowKeyDown(event: KeyboardEvent) {
		if (event.ctrlKey || event.altKey || event.metaKey) return; // leave browser shortcuts alone
		if (this.isTypingTarget(event.target)) return;

		// Arrow keys browse the keyboard while one of its keys has the focus.
		const direction = ARROW_DIRECTIONS[event.key];
		if (direction) {
			const focused = this.buttonFor(document.activeElement)?.key;
			if (!focused) return;

			event.preventDefault();
			const next = KEY_NAVIGATION[focused][direction];
			if (next) this.buttons().find(b => b.key === next)?.element.focus();
			return;
		}

		const phoneKey = phoneKeyFor(event);
		if (!phoneKey) return;

		event.preventDefault(); // e.g. Space and PageDown would otherwise scroll
		if (event.repeat || this.held.has(event.code)) return;

		const button = this.buttons().find(b => b.key === phoneKey);
		if (!button) return;

		this.held.set(event.code, button);
		button.onPress(event);
	}

	@HostListener('window:keyup', ['$event'])
	onWindowKeyUp(event: KeyboardEvent) {
		const button = this.held.get(event.code);
		if (!button) return;

		this.held.delete(event.code);
		event.preventDefault();
		button.onRelease(event);
	}

	/** Losing the window mid-press (alt-tab) would never see the keyup: cancel the presses. */
	@HostListener('window:blur')
	onWindowBlur() {
		for (const button of this.held.values()) {
			button.onRelease(new Event('blur'));
		}
		this.held.clear();
	}

	private isTypingTarget(target: EventTarget | null): boolean {
		return target instanceof HTMLElement &&
			(target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
	}

	// --- D-pad pressed look ------------------------------------------------
	// The d-pad's metallic shading is driven by --up / --down / --left / --right,
	// which only make sense one direction at a time. Several arrows can be held
	// at once, so only the most recently pressed one is drawn as pressed; when
	// it is released the one pressed before it takes over again.

	private readonly heldArrows = signal<PhoneKey[]>([]);

	/** The class on .special that draws the pressed d-pad arrow, if any. */
	protected readonly dpadClass = computed(() => {
		const held = this.heldArrows();
		return held.length ? `dpad-${held[held.length - 1]}` : '';
	});

	onDpadPress(key: PhoneKey, down: boolean) {
		this.heldArrows.update(held => {
			const rest = held.filter(k => k !== key);
			return down ? [...rest, key] : rest;
		});
	}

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