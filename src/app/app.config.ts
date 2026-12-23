import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';

/** Providers for the demo application. */
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners()],
};
