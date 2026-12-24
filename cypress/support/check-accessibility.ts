import type { AxeResults, NodeResult, Result, RunOptions } from 'axe-core';

/** The part of axe that the tests use, once its script is in the page. */
type AxeWindow = Cypress.AUTWindow & {
  axe?: {
    run: (context: Document, options: RunOptions) => Promise<AxeResults>;
  };
};

/** The level AA of WCAG 2.2, which includes everything before it. */
const OPTIONS: RunOptions = {
  runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
};

/** Sums up a violation in one line, with the elements that cause it. */
function describeViolation({ help, id, nodes }: Result): string {
  const targets: string = nodes
    .map(({ target }: NodeResult): string => target.join(' '))
    .join(', ');

  return `${id}: ${help} (${targets})`;
}

/**
 * Runs axe on the whole page and fails on any violation. It runs inside the
 * tested page, because some rules look at the document.
 */
export function checkAccessibility(): void {
  cy.readFile<string>('node_modules/axe-core/axe.min.js').then(
    (source: string): void => {
      cy.document().then((page: Document): void => {
        const script: HTMLScriptElement = page.createElement('script');
        script.textContent = source;
        page.head.append(script);
      });
    },
  );

  // A half faded button has less contrast, so it has to be there first.
  cy.document().should((page: Document): void => {
    expect(
      page
        .getAnimations()
        .filter(({ playState }: Animation): boolean => playState === 'running'),
      'animations that still run',
    ).to.have.length(0);
  });

  cy.window()
    .then(({ axe, document: page }: AxeWindow): Promise<AxeResults> =>
      axe
        ? axe.run(page, OPTIONS)
        : Promise.reject(new Error('axe did not load in the page.')),
    )
    .then(({ passes, violations }: AxeResults): void => {
      expect(passes, 'axe rules that ran').not.to.have.length(0);
      expect(violations.map(describeViolation), 'axe violations').to.deep.equal(
        [],
      );
    });
}
