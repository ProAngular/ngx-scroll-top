import { createConfig } from '@proangular/eslint-config';
import { defineConfig } from 'eslint/config';

const RULE = 'no-restricted-syntax';

// Stylelint does not read inline styles, so ESLint looks for ::ng-deep there.
// Remove this once the shared config has the same two selectors.
const NG_DEEP = [
  'Literal[value=/::ng-deep/]',
  'TemplateElement[value.raw=/::ng-deep/]',
].map((selector) => ({ selector, message: 'Do not use ::ng-deep.' }));

// A block of its own would replace the shared list, so this adds to it.
export default defineConfig(
  createConfig({ prefix: 'ngx' }).map((config) =>
    config.rules?.[RULE]
      ? {
          ...config,
          rules: {
            ...config.rules,
            [RULE]: [...config.rules[RULE], ...NG_DEEP],
          },
        }
      : config,
  ),
);
