# Contributing

Thanks for helping out! Please open an issue first if it's a large change, so
nobody does the work for nothing.

## Set up

You need the Node and npm versions listed under `engines` in `package.json`. npm
refuses to install with any other version.

```sh
npm ci
npm start
```

`npm start` opens a demo page that uses the button from `src/app/public`. That
folder is the library. Everything else in `src` is only the demo.

`exports` in `package.json` tells the build where the library starts. The build
replaces it with the finished files in `dist/npm`.

## Make a change

1. Create a branch from `main` with a short kebab-case name.
2. Make the change together with its tests. Both test suites need 100 percent
   coverage, so write the missing test instead of lowering a threshold or
   excluding a file.
3. Write commit messages as plain sentences that say what changed.
4. Open a pull request to `main`.

`npm ci` also sets up two Git hooks. The first one formats and lints the staged
files of each commit, and leaves out whatever you didn't stage. The second one
runs the unit tests before a push. Please don't skip them with `--no-verify`,
because the pull request runs the same checks.

## Checks

| Command                     | What it checks                                 |
| --------------------------- | ---------------------------------------------- |
| `npm run format:check`      | Prettier, import order included                |
| `npm run lint`              | ESLint, for TypeScript and templates           |
| `npm run stylelint`         | Stylelint, for SCSS                            |
| `npm run typecheck`         | Types of the source, the specs and the scripts |
| `npm test`                  | Both test suites with their coverage           |
| `npm run build:prod`        | The demo page                                  |
| `npm run npm-build-package` | The package that goes to npm                   |

`npm run format`, `npm run lint:fix` and `npm run stylelint:fix` fix what they
can.

## Code rules

The linters enforce most of these. If one complains, fix the code. A disable
comment does nothing and gets reported too.

- Write the type on everything: variables, class fields, parameters and return
  values, even when it's obvious.
- Never use `any`, a non-null assertion (`!`) or an unsafe cast. Use `unknown`
  and narrow it.
- Never use `::ng-deep`, for the same reason as `any`. It reaches into another
  component, so neither one can change without breaking the other. Give that
  component an input or a CSS custom property instead, and style Angular
  Material with its `mat.*-overrides` mixins, never through its internal
  classes.
- Raw colors go in `src/app/styles/_colors.scss` and nowhere else.
- Use logical properties in SCSS, such as `inline-size` instead of `width`.
- Import from another folder through `src/...`, never with `../`.

Two things in the library look like exceptions and are there on purpose, because
changing them would break every app that uses it:

- `NgxScrollTopComponent` keeps its `Component` suffix, and its files keep the
  matching names.
- The `position` input takes `'left'` or `'right'` instead of an enum, so it can
  be a plain attribute in a template.

## Dependencies

Dependabot opens grouped updates every week and security updates right away.
Nothing is merged automatically. Two kinds of updates need a hand:

- Angular majors go through `npm run update:angular`, which also changes the
  code.
- npm only runs install scripts for the exact versions in `allowScripts`. When
  an update changes one of those packages, look at the new version first and
  then approve it with `npm install-scripts approve <package>`.

GitHub Actions are pinned to a full commit SHA with the version in a comment. A
test fails when one isn't.

## Releases

1. Work on a branch named for the version, such as `v22.1.0`. The major version
   matches the Angular major.
2. Set the version with `npm version 22.1.0 --no-git-tag-version`.
3. Open a pull request to `main` titled `vX.Y.Z - Short description`.
4. Squash merge it.

The Release workflow then runs the checks again, creates the tag and publishes
the package to npm and GitHub Packages. Nobody tags by hand. A merge that leaves
the version alone releases nothing.

If publishing fails after the tag was created, fix the cause and use "Re-run
failed jobs" on that run. A new run finds the tag and publishes nothing.

Two names can't change on their own, because settings outside of the repository
point at them:

- npm trusts `.github/workflows/on-merge-main-deploy-npmjs.yml` to publish.
- The rules of `main` require a check named `verify_pull_request`.
