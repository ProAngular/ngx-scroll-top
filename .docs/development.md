# Development

The repository holds the library and a demo page that uses it. Only the library
is published.

| Folder            | Contents                                                |
| ----------------- | ------------------------------------------------------- |
| `src/app/public`  | The library. `public.ts` lists everything it exports.   |
| `src/app`         | The demo, which uses the library like any app does.     |
| `src/app/testing` | Helpers for the unit tests of both.                     |
| `.scripts`        | Scripts for the repository itself, with their own tests |

`cypress` holds the browser tests, as a package of its own.

## Set up

You need [Node.js](https://nodejs.org) 24.24 or a later 24 release, and npm
12.2.2 or a later 12 release. `npm ci` refuses other versions.

```sh
npm install --global npm@12.2.2
npm ci
npm start
```

`npm start` opens the demo at <http://localhost:4200>.

## Commands

| Command                 | What it does                                          |
| ----------------------- | ----------------------------------------------------- |
| `npm start`             | Serves the demo and opens it in the browser           |
| `npm run build`         | Builds the demo into `dist/ngx-scroll-top`            |
| `npm run build:package` | Builds the npm package into `dist/npm`                |
| `npm test`              | Runs every unit test with coverage                    |
| `npm run test:watch`    | Runs the unit tests in `src` again on every change    |
| `npm run format`        | Formats every file                                    |
| `npm run lint:fix`      | Checks the code and fixes what it can                 |
| `npm run stylelint:fix` | Checks the styles and fixes what it can               |
| `npm run typecheck`     | Checks the types of the demo, library, specs, scripts |

## Tests

| What                   | Tool    | Command                  |
| ---------------------- | ------- | ------------------------ |
| The library and demo   | Vitest  | `npm run test:app`       |
| Scripts in `.scripts/` | Vitest  | `npm run test:scripts`   |
| Both, in Chrome        | Cypress | `npm run test:component` |

`npm test` runs the first two, and both need 100 percent coverage. Cypress needs
Google Chrome and is a package of its own, so install it once with
`npm run cypress:install`. `npm run cypress:open` opens it to pick the tests.

- Unit tests are next to the file they test. A local `setup()` function builds
  what a test needs, so no test depends on another.
- jsdom has no layout, no focus outline and no animation. Test those in the
  browser.
- `checkAccessibility` runs the WCAG 2.2 AA rules of axe on the whole page. Do
  not turn off a rule or leave out an element. Fix the page.
- The demo is a single page, so its component test already covers all of it and
  there are no end-to-end tests.

## Code rules

The rules come from `@proangular/eslint-config`, `@proangular/prettier-config`
and `@proangular/stylelint-config`. When one complains, fix the code. A disable
comment does nothing and gets reported too.

- Every variable, class field, parameter and return value has a type.
- No `any`, no non-null assertion (`!`) and no unsafe cast. Use `unknown` and
  narrow it.
- No `::ng-deep`, for the same reason as `any`. It reaches into another
  component, so neither one can change without breaking the other. Give that
  component an input or a CSS custom property instead, and style Angular
  Material with its `mat.*-overrides` mixins.
- Raw colors are only in `src/app/styles/_colors.scss`. The demo uses the tokens
  from `_theme.scss`. The library uses the colors directly, because an app that
  installs it doesn't have those tokens.
- Properties are logical, such as `inline-size` instead of `width`.
- Imports from another folder use `src/...`, never `../`. Files in the library
  import each other with `./`, because the build takes any other path for a
  package that has to be installed.

## The package

`npm run build:package` runs the `package` target in `angular.json`, which uses
Angular's library builder. The builder finds the library through `exports` in
`package.json`. That path leads to the source here, and the builder replaces it
with the built files in `dist/npm/package.json`.

The builder also copies settings that only matter in this repository, such as
the npm version. `.scripts/clean-manifest.ts` removes them, so nobody who
installs the package gets a warning about them.

## Exceptions to the usual standards

Changing the first two would break every app that uses the library, so they have
to wait for a major version:

- `NgxScrollTopComponent` keeps its suffix, and its files keep the matching
  names.
- The `position` input takes `'left'` or `'right'` instead of an enum, so it can
  be a plain attribute in a template.

The other two only concern the demo:

- The header is a toolbar from Angular Material.
- The footer reads the year with the native `Date`. A date library would be a
  lot for one number.
