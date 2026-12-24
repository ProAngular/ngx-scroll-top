import { Component } from '@angular/core';

import { mount } from 'cypress/angular';
import { checkAccessibility } from 'support/check-accessibility';

import { NgxScrollTopComponent } from 'src/app/public/public';

/** Scrolls and waits until the page has told its listeners. */
function scrollPage(page: Window, top: number): Promise<void> {
  return new Promise<void>((resolve: () => void): void => {
    page.addEventListener(
      'scroll',
      (): void => {
        resolve();
      },
      { once: true },
    );
    page.scrollTo(0, top);
  });
}

/** A long page with a footer that the button may not cover. */
@Component({
  imports: [NgxScrollTopComponent],
  selector: 'ngx-example',
  template: `
    <div style="block-size: 3000px"></div>
    <footer style="block-size: 200px">Footer</footer>
    <ngx-scroll-top bottomOffset="200px" height="3rem" width="3rem" />
  `,
})
class Example {}

describe('NgxScrollTopComponent', (): void => {
  beforeEach((): void => {
    mount(Example);
    cy.contains('footer', 'Footer').should('exist');
  });

  it('appears below the threshold and is accessible', (): void => {
    cy.scrollTo(0, 420);
    cy.get('ngx-scroll-top button').should('not.exist');

    cy.scrollTo(0, 1000);
    cy.get('ngx-scroll-top button').should('have.css', 'opacity', '1');
    checkAccessibility();
  });

  it('goes back to the top with the keyboard and leaves the page', (): void => {
    cy.scrollTo(0, 1000);
    cy.get('ngx-scroll-top button').should('be.visible');

    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should('have.attr', 'aria-label', 'Scroll to top');
    cy.press(Cypress.Keyboard.Keys.SPACE);

    cy.window().its('scrollY').should('equal', 0);
    cy.get('ngx-scroll-top button').should('not.exist');
  });

  it('shows the focus from the keyboard', (): void => {
    cy.scrollTo(0, 1000);
    cy.get('ngx-scroll-top button').should('be.visible');

    cy.press(Cypress.Keyboard.Keys.TAB);

    cy.focused()
      .should('match', 'button')
      .and('not.have.css', 'outline-style', 'none');
  });

  it('stays when somebody scrolls back down while it fades out', (): void => {
    cy.scrollTo(0, 1000);
    cy.get('ngx-scroll-top button').should('have.css', 'opacity', '1');

    cy.window().then(async (page: Window): Promise<void> => {
      await scrollPage(page, 0);
      await scrollPage(page, 1000);
      // Twice as long as the fade-out, which would have removed it by then.
      await new Promise<void>((resolve: () => void): void => {
        page.setTimeout(resolve, 400);
      });

      expect(page.document.querySelector('ngx-scroll-top button')).to.not.equal(
        null,
      );
    });
  });

  it('goes back to the top with a click', (): void => {
    cy.scrollTo(0, 1000);

    cy.get('ngx-scroll-top button').click();

    cy.window().its('scrollY').should('equal', 0);
  });

  it('never comes closer to the edge than its distance from it', (): void => {
    cy.scrollTo('bottom');
    cy.window().then(async (page: Window): Promise<void> => {
      const { scrollY: end }: Window = page;
      const distances: number[] = [];

      // The footer comes into view 200 pixels before the end.
      for (let left: number = 230; left >= 0; left -= 5) {
        await scrollPage(page, end - left);
        await new Promise<void>((resolve: () => void): void => {
          page.setTimeout(resolve, 20);
        });
        distances.push(
          parseFloat(
            page.document.querySelector<HTMLElement>('ngx-scroll-top')?.style
              .bottom ?? '',
          ),
        );
      }

      expect(Math.min(...distances)).to.equal(16);
      expect(distances.at(-1)).to.equal(216);
      expect(distances).to.deep.equal(
        [...distances].sort((a: number, b: number): number => a - b),
      );
    });
  });

  it('stays above the footer at the end of the page', (): void => {
    cy.scrollTo('bottom');

    cy.get('ngx-scroll-top button').should('be.visible');
    cy.get('footer').then((footer: JQuery): void => {
      const top: number | undefined = footer
        .get(0)
        ?.getBoundingClientRect().top;

      cy.get('ngx-scroll-top').should((button: JQuery): void => {
        expect(button.get(0)?.getBoundingClientRect().bottom).to.be.at.most(
          top ?? 0,
        );
      });
    });
  });
});
