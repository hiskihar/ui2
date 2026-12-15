# UI squared

A browser-based dumbphone: a UI inside a UI operated with a physical-style keypad. Built to explore how far a deliberately limited device can go before it stops being usable.

![Sending a text message](docs/media/message-small.gif)

| Home | Call | Contacts | Settings |
| --- | --- | --- | --- |
| ![Home screen](docs/media/home.jpg) | ![Call screen](docs/media/call.jpg) | ![Contacts](docs/media/contacts.jpg) | ![Settings](docs/media/settings.jpg) |


**Live demo:** https://hiskihar.github.io/ui2/

## Why

Smartphones are built to hold attention. A dumbphone flips that: fewer features, fewer distractions, and a device that does calls, texts and contacts well and nothing else. This project asks a design question behind that idea: **what interaction model makes a minimal phone fast and pleasant to use without a touchscreen?**

The answer here is a keypad-first interface. Every function is reachable with the number keys, the d-pad and two soft keys, and the same layout works with a physical keyboard.

## Design decisions

- **Keypad, not touch.** Text entry uses multi-tap (T9-style) input: repeated presses cycle through the characters on a key, and a long press types the digit. This matches what people already know from older phones.
- **Physical keyboard mapping.** The numeric keypad is mirrored so that its top row matches the phone's top row (789 on the numpad sends 123 on the phone). Other keys follow the same logic. See [physical-keymap.ts](src/app/models/physical-keymap.ts).
- **Visible focus.** Each key's hover and focus state is a soft blue glow. Focus is the main way a keyboard user knows where they are, so it is styled as carefully as the keys themselves.
- **Feedback.** Key presses have short audio cues, which stand in for the tactile click of a real keypad.
- **Limited, consistent themes.** Seven themes change the wallpaper and the selection colour. They are the only visual customisation, so the phone never drifts into the clutter of a customisable smartphone.

## Keyboard mapping

You can use the phone with a physical keyboard, or with the on-screen keypad using a mouse or touch.

### Keys

| Physical key | Phone key | Notes |
| --- | --- | --- |
| `0`–`9` (top row) | `0`–`9` | |
| Numpad `7` `8` `9` / `4` `5` `6` / `1` `2` `3` | `1` `2` `3` / `4` `5` `6` / `7` `8` `9` | Mirrored vertically, so the numpad's top row presses the phone's top row |
| Numpad `0` | `0` | |
| `*` (or numpad `*`) | `*` | |
| `#` | `#` | |
| Numpad `.` or `,` | `#` | |
| `W` `A` `S` `D` | Up, Left, Down, Right | D-pad |
| `Space` | Select | Centre of the D-pad |
| `Insert` | Option | Top-left soft key |
| `Delete` | Accept | Call key |
| `Page Up` | Back | Top-right soft key |
| `Page Down` | Decline | End-call key |

With NumLock off, the numpad sends navigation keys (such as `Delete` and `Page Up`), so these act as the keys in the table.

### Moving between keys

| Physical key | Action |
| --- | --- |
| Arrow keys | Move focus between the keys on the on-screen keypad, without pressing them |
| `Enter` | Press the focused key |
| Hold `Enter` for 0.5 s | Long press (for example, types a digit in a text field) |
| Hold `Enter` for 2.5 s | Extra long press |

### Source

The mappings are defined in [physical-keymap.ts](src/app/models/physical-keymap.ts) (physical keys to phone keys) and [keyboard-navigation.ts](src/app/models/keyboard-navigation.ts) (arrow-key movement between on-screen keys).

## Features

- Home screen, menu and navigation bar
- Calls: dialling, an in-call screen and a call-simulation model
- Messages: list, read and compose
- Contacts: list, details, add and edit
- Gallery
- Settings, including theme selection
- Lock screen and lock notice
- Keyboard input with multi-tap text entry and cursor movement

## Tech stack

- [Angular](https://angular.dev) 21 with standalone components
- TypeScript
- SCSS, with a sizing system that scales the interface consistently across screen sizes (see `src/styles/_sizing.scss`)
- [Vitest](https://vitest.dev) for unit tests
- GitHub Actions for building and deploying to GitHub Pages

## Project structure

```
src/app/
├── features/        Screens and UI components
│   ├── keyboard/    The physical-style keypad
│   ├── phone/       The phone shell
│   └── os/          The operating system: home, menu, calls, messages, contacts, settings…
├── models/          Pure logic: T9 text entry, keyboard navigation, keymap, call simulation, themes
└── services/        App state: contacts, messages, settings, dialer, lock, audio, backlight
```

The `models/` folder has no Angular code, so its logic can be tested on its own. The text-entry and navigation logic in particular are covered by unit tests (`*.spec.ts`).

## Getting started

Requirements: Node.js 22 or newer and npm.

```powershell
npm install
npm start
```

Then open http://localhost:4200/.

### Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Starts the development server with live reload |
| `npm test` | Runs the unit tests with Vitest |
| `npm run build` | Builds the app into `dist/` |
| `npm run build:pages` | Builds with the base path used on GitHub Pages |

## Deployment

Every push to `master` builds the app and deploys it to GitHub Pages using `.github/workflows/deploy.yml`.

## Acknowledgements

Built with [Angular CLI](https://github.com/angular/angular-cli).

## Licence

The code is licensed under the MIT License. See [LICENSE](LICENSE).

The sound effects in `public/assets/audio/` were created by Hiski Härkönen and are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [public/assets/audio/LICENSE.txt](public/assets/audio/LICENSE.txt).

The interface uses Scada by The Scada Project Authors, licensed under the [SIL Open Font License 1.1](public/assets/fonts/Scada-OFL.txt).
