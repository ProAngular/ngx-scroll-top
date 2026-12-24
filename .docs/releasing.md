# Releasing

Merging a pull request that changes the version in `package.json` releases the
package. Nobody tags or publishes by hand.

## Making a release

1. Work on a branch named for the version, such as `v22.1.0`.
2. Set the version with `npm version 22.1.0 --no-git-tag-version`, which updates
   `package.json` and `package-lock.json`.
3. Open a pull request to `main` titled `vX.Y.Z - Short description` and wait
   for its checks to pass.
4. Squash merge it.

The Release workflow first looks for the tag of the version. If there is none,
it runs the checks again, creates the `vX.Y.Z` tag and publishes that tag to
npm, with provenance, and to GitHub Packages. If the tag already exists it stops
there without running the checks, so do not create the tag or a GitHub release
for it before the workflow has run.

If publishing fails after the tag was created, fix the cause and use "Re-run
failed jobs" on that run. A new run finds the tag and publishes nothing.

The major version matches the Angular major, so `22.x.x` goes with Angular 22.

## Names that settings outside the repository use

- npm trusts the Release workflow by its file name,
  `on-merge-main-deploy-npmjs.yml`, so the repository stores no npm token.
  Renaming the file means changing the trusted publisher in the settings of the
  package on npm first.
- The rules of `main` require the check `verify_pull_request`, which is the name
  of the job in `verify.yml`. Renaming the job means changing the rules too, or
  no pull request can be merged. The rules need the check `Cypress` as well, or
  a failed browser test does not stop a merge.
