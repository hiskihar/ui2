import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { KeyboardComponent } from "../keyboard/keyboard.component";
import { SettingsService } from "../../services/settings.service";
import { OsComponent } from "../os/os.component";

@Component({
	selector: 'app-phone',
	standalone: true,
	templateUrl: './phone.component.html',
	styleUrls: ['./phone.component.scss'],
	imports: [KeyboardComponent, OsComponent],
	host: { '[style.--px]': 'px()' },
})
export class PhoneComponent {
	protected readonly settings = inject(SettingsService);

	/**
	 * One physical (device) pixel as a CSS length, published as `--px`.
	 *
	 * CSS can't know the device pixel ratio, so `round()` can only snap to CSS
	 * pixels, which at 125 % are 1.25 physical pixels each. With `--px` the
	 * layout can round to whole physical pixels instead (see styles/_sizing.scss).
	 * It's re-read whenever the ratio changes (browser zoom, moving the window
	 * to another monitor).
	 */
	protected readonly px = signal('1px');

	constructor() {
		const destroyRef = inject(DestroyRef);

		afterNextRender(() => {
			let query: MediaQueryList | undefined;

			const update = () => {
				query?.removeEventListener('change', update);
				const ratio = window.devicePixelRatio || 1;
				this.px.set(`${1 / ratio}px`);
				// Fires once when the ratio stops matching this value.
				query = window.matchMedia(`(resolution: ${ratio}dppx)`);
				query.addEventListener('change', update);
			};

			update();
			destroyRef.onDestroy(() => query?.removeEventListener('change', update));
		});
	}
}
