# Dumbphone

A browser-based dumbphone: a phone UI you operate with a physical-style keypad, built to explore how far a deliberately limited device can go before it stops being usable.

<!-- TODO: add a GIF of a call and a text message here (keep it under 5 MB). -->
<!-- TODO: add screenshots of the home screen, contacts and settings. -->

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

<!-- TODO: link the usability study write-up here once it exists, with the task results. -->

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

## Accessibility

<!-- TODO: fill in after the accessibility pass (screen-reader testing with NVDA, contrast check, reduced-motion support). -->

The interface is designed to be used entirely from the keyboard. Screen-reader support and contrast checks are in progress.

## Research

<!-- TODO: summarise the usability study here: participants, tasks, measures (completion, time, errors) and SUS score, plus what changed as a result. -->

## Roadmap

- Usability study of the main tasks (call, text, find a contact, change theme)
- Screen-reader labels and contrast audit
- Performance measurements (Lighthouse, input latency)
- Symbol picker for the `*` key

## Acknowledgements

Built with [Angular CLI](https://github.com/angular/angular-cli).

## Licence

<!-- TODO: choose a licence (MIT is a common choice for portfolio projects). -->
