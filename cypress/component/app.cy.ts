import { mount } from 'cypress/angular';
import { checkAccessibility } from 'support/check-accessibility';

import { App } from 'src/app/app';

describe('App', (): void => {
  it('is accessible at the top and at the end of the page', (): void => {
    mount(App);

    cy.contains('h1', '@proangular/ngx-scroll-top').should('be.visible');
    checkAccessibility();

    cy.scrollTo('bottom');
    cy.get('ngx-scroll-top button').should('have.length', 2);
    cy.contains('footer', 'ngx-scroll-top v').should('be.visible');
    checkAccessibility();
  });
});
