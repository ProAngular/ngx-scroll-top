import { ComponentFixture, TestBed } from '@angular/core/testing';

import { version } from 'package.json';

import { expectAccessibleNames, queryElement } from 'src/app/testing';

import { Footer } from './footer';

async function setup(now: string): Promise<HTMLElement> {
  vi.useFakeTimers({ now: new Date(now), toFake: ['Date'] });
  onTestFinished((): void => {
    vi.useRealTimers();
  });
  const fixture: ComponentFixture<Footer> = TestBed.createComponent(Footer);
  await fixture.whenStable();

  return queryElement(document, 'footer', HTMLElement);
}

describe('Footer', (): void => {
  it('shows the years from the first one to this one', async (): Promise<void> => {
    const footer: HTMLElement = await setup('2026-06-15T12:00:00Z');

    expect(footer.textContent).toContain('Pro Angular 2022 - 2026');
    expectAccessibleNames(footer);
  });

  it('shows a single year in the first one', async (): Promise<void> => {
    const footer: HTMLElement = await setup('2022-06-15T12:00:00Z');

    expect(footer.textContent).toContain('Pro Angular 2022');
    expect(footer.textContent).not.toContain('2022 -');
  });

  it('shows the version of the library', async (): Promise<void> => {
    const footer: HTMLElement = await setup('2026-06-15T12:00:00Z');

    expect(footer.textContent).toContain(`ngx-scroll-top v${version}`);
  });
});
