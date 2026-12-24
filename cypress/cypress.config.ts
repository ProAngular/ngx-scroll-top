import { defineConfig } from 'cypress';

export default defineConfig({
  component: {
    devServer: {
      bundler: 'webpack',
      framework: 'angular',
      options: {
        // Cypress runs in this package, and the application is one level up.
        projectConfig: {
          buildOptions: {
            inlineStyleLanguage: 'scss',
            stylePreprocessorOptions: { includePaths: ['../src/app/styles'] },
            // The contrast checks need the demo's real colors.
            styles: ['../src/styles.scss'],
            tsConfig: 'tsconfig.json',
          },
          root: '..',
          sourceRoot: '../src',
        },
      },
      // The footer imports only the version from `package.json`. The build of the
      // application allows that, but webpack reports it as an error by default.
      webpackConfig: { module: { parser: { json: { namedExports: true } } } },
    },
    indexHtmlFile: 'support/component-index.html',
    specPattern: 'component/**/*.cy.ts',
    supportFile: false,
  },
  downloadsFolder: 'downloads',
  fixturesFolder: false,
  screenshotsFolder: 'screenshots',
  videosFolder: 'videos',
});
