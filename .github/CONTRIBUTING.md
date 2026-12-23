# Contributing

Thanks for helping out! [Development](../.docs/development.md) explains how to
set up the project and lists its commands. By taking part you agree to the
[Code of Conduct](CODE_OF_CONDUCT.md). Report security problems as described in
[SECURITY.md](SECURITY.md), not in an issue.

## Make a change

1. Open an issue first if it's a large change, so nobody works for nothing.
2. Create a branch from `main` with a short kebab-case name. Releases use the
   version as the name, such as `v22.1.0`.
3. Make the change together with its tests. Every unit test suite needs 100
   percent coverage. Write the missing test instead of lowering a threshold or
   excluding a file.
4. Write commit messages as plain sentences that say what changed, such as
   `Show the keyboard focus on the button.`
5. Open a pull request to `main`. Open it as a draft while you're still working
   on it.

`npm ci` sets up two Git hooks. The first formats and lints the files of each
commit, and the second runs the unit tests before a push. Please don't skip them
with `--no-verify`, because the pull request runs the same checks.

Pull requests are squash merged, so `main` has one commit for each of them.

## Dependencies

Dependabot opens grouped updates every week and security updates right away.
Nothing is merged automatically. Two kinds of updates need a hand:

- Angular majors go through `npm run update:angular`, which also changes the
  code.
- npm runs install scripts only for the exact versions in `allowScripts`. When
  an update changes one of those packages, look at the new version and then
  approve it with `npm install-scripts approve <package>`.

GitHub Actions are pinned to a full commit SHA with the version in a comment. A
test fails when one isn't.

## Releases

A merge that changes the version in `package.json` releases the package.
[Releasing](../.docs/releasing.md) has the steps.
