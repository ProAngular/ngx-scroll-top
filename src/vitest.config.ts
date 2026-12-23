import { defineConfig } from 'vitest/config';

// `ng test` reads this file and adds the Angular build, jsdom and the globals.
export default defineConfig({
  test: {
    // `coverageInclude` is in angular.json, because the builder has to add its
    // own bundles to it. Set here, it would report 0% for every file.
    coverage: {
      enabled: true,
      exclude: [
        // Barrels only pass on exports.
        'src/**/index.ts',
        'src/app/public/public.ts',
        // The entry point only starts the demo.
        'src/main.ts',
        // Lists of providers and routes without logic.
        'src/app/app.config.ts',
        'src/app/app.routes.ts',
        // Settings without logic, and the tests themselves.
        'src/vitest.config.ts',
        'src/**/*.spec.ts',
      ],
      reporter: ['text-summary', 'html', 'lcovonly'],
      reportsDirectory: 'coverage/app',
      thresholds: { 100: true },
    },
  },
});
