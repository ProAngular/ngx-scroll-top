import { ComponentFixture, TestBed } from '@angular/core/testing';

import { expectAccessibleNames, queryElement } from 'src/app/testing';

import { Header } from './header';

async function setup(): Promise<HTMLElement> {
  const fixture: ComponentFixture<Header> = TestBed.createComponent(Header);
  await fixture.whenStable();

  return queryElement(document, 'mat-toolbar', HTMLElement);
}

describe('Header', (): void => {
  it('links to the website and the repository by name', async (): Promise<void> => {
    const toolbar: HTMLElement = await setup();

    const links: string[] = [
      ...toolbar.querySelectorAll<HTMLAnchorElement>('a[href]'),
    ].map((link: HTMLAnchorElement): string => link.href);

    expect(links).toEqual([
      'https://www.proangular.com/',
      'https://github.com/ProAngular/ngx-scroll-top',
    ]);
    expectAccessibleNames(toolbar);
  });
});
