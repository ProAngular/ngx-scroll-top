import { ComponentFixture, TestBed } from '@angular/core/testing';

import { expectAccessibleNames, queryElement } from 'src/app/testing';

import { FooterComponent } from './footer.component';

function setup(now: string): HTMLElement {
  vi.useFakeTimers({ now: new Date(now), toFake: ['Date'] });
  onTestFinished((): void => {
    vi.useRealTimers();
  });
  const fixture: ComponentFixture<FooterComponent> =
    TestBed.createComponent(FooterComponent);
  fixture.detectChanges();

  return queryElement(document, 'footer', HTMLElement);
}

describe('FooterComponent', (): void => {
  it('shows the years from the first one to this one', (): void => {
    const footer: HTMLElement = setup('2026-06-15T12:00:00Z');

    expect(footer.textContent).toMatch(/Pro Angular 2022\s+- 2026/);
    expectAccessibleNames(footer);
  });

  it('shows a single year in the first one', (): void => {
    const footer: HTMLElement = setup('2022-06-15T12:00:00Z');

    expect(footer.textContent).not.toContain('- 2022');
  });
});
