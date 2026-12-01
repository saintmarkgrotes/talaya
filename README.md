# Talaya

**Every thought, worth keeping.**

Talaya is a minimalist offline notes app for Android and iOS. Its warm cream background, sage accents, notebook illustration, and rounded note cards create a calm place to keep personal thoughts.

## Features

- Create notes with a title and multiline content; whitespace-only fields cannot be saved.
- Read notes in a performant `FlatList`, with previews, modification dates, and a total count.
- Edit notes in a keyboard-aware modal, with existing text already filled in.
- Delete individual notes after confirmation.
- Keep notes sorted by most recent modification.
- Save every successful change locally and reload it on the next launch.
- Loading indicators, storage error recovery, and confirmation before discarding an unsaved draft.
- Safe-area support, scalable text, accessible button labels, and a centered layout on tablets.

## Technologies

Expo SDK 58, React Native 0.88, React 19, JavaScript, React Hooks, AsyncStorage, Expo Vector Icons, Expo Font, and React Native Safe Area Context. TypeScript checks the JavaScript through JSDoc without requiring TypeScript application files. ESLint and Node's built-in test runner provide development checks.

This is one screen with a React Native modal. There are no navigation routes, accounts, APIs, servers, cloud databases, or application-level Context/Redux state.

## Install and run

Use Node.js 22 LTS (22.13+) or 24 LTS (24.3+) and npm. From the project folder:

```sh
npm ci
npx expo start
```

Open the QR code in an Expo Go version compatible with SDK 58 on Android or iOS. Press `a` for a configured Android emulator, or `i` for the iOS simulator on macOS. AsyncStorage and safe-area support are included in the matching Expo Go version. To install additional dependencies, use `npx expo install <package>` so Expo can choose compatible versions.

The development app needs the Metro server to load JavaScript. An installed production build contains its own JavaScript and icon font and runs fully offline. To build with EAS, configure your Expo account and build profiles using `npx eas-cli@latest build:configure`, then run `npx eas-cli@latest build --platform android` or `--platform ios`. Signing and distribution require the appropriate platform credentials.

## How local persistence works

1. `useNotes` runs a `useEffect` with an empty dependency array when the app mounts. It retrieves `@talaya/notes:v1` using `AsyncStorage.getItem()`.
2. `JSON.parse()` converts the saved string into an array. Records and unique IDs are checked before enabling modifications. Missing storage starts an empty notebook; unreadable storage displays a retry state without overwriting the saved value.
3. Creating a note assigns a locally generated unique ID plus ISO creation and modification timestamps. Editing preserves its ID and creation date, and updates its modification date. Deletion filters out the selected ID.
4. Each change is serialized with `JSON.stringify()` and written using `AsyncStorage.setItem()`. Only after that promise succeeds does the displayed array change. A synchronous lock prevents overlapping writes.
5. `async/await` and `try...catch` handle read and write failures. Failed saves keep the editor draft open; failed deletions keep the existing note. Saving is disabled until loading succeeds.

AsyncStorage persists across ordinary app closures and restarts. It is unencrypted device storage, not a backup service. Uninstalling the app or clearing its data can remove notes. Unsaved drafts exist only in memory. No network access is needed to create, read, edit, or delete saved notes.

## Project structure

```text
App.js                         Safe-area provider and status bar
src/components/NotesScreen.js  Notebook list, empty state, delete confirmation
src/components/NoteEditor.js   Create/edit modal and draft state
src/hooks/useNotes.js          Loading, CRUD coordination, write lock
src/storage/notes.js           Serialization, validation, sorting, note updates
src/theme.js                   Shared palette and typography
tests/notes.test.mjs            Persistence and failure-path tests
```

## Checks

```sh
npm run lint
npm run typecheck
npm test
npx expo export --platform android --platform ios
```

The storage tests use an in-memory adapter to verify serialization, fresh reads after CRUD operations, ordering, invalid data, unique IDs, and storage failures. They do not replace testing native storage on a device.

### Device acceptance checklist

On both Android and iOS:

1. Launch with no saved data and check the empty state. Verify empty or whitespace-only fields cannot be saved.
2. Save two notes, force-close the app, reopen, and confirm both notes and their text remain.
3. Edit the older note, save, and confirm it moves to the top and retains its changes after reopening.
4. Cancel a deletion and confirm the note stays. Confirm a deletion, reopen the app, and confirm the note stays deleted.
5. Cancel an edited draft and verify both “Keep writing” and “Discard” behave correctly. Try Android's hardware back button too.
6. Enter a long note with the keyboard open. Verify the content can scroll and Save/Cancel remain reachable, including at larger text sizes.
7. Repeat CRUD in airplane mode using an installed build (or an already-loaded development session).
8. Delete all notes and confirm the empty state returns.
