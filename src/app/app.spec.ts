import { ComponentFixture, TestBed } from '@angular/core/testing';

import { expectAccessibleNames, queryElement } from 'src/app/testing';

import { App } from './app';

async function setup(): Promise<HTMLElement> {
  const fixture: ComponentFixture<App> = TestBed.createComponent(App);
  await fixture.whenStable();

  return queryElement(document, 'ngx-body', HTMLElement);
}

describe('App', (): void => {
  it('has one main heading', async (): Promise<void> => {
    await setup();

    expect(document.querySelectorAll('main h1')).toHaveLength(1);
  });

  it('fills the page with enough text to scroll', async (): Promise<void> => {
    const body: HTMLElement = await setup();

    expect(body.querySelectorAll('p')).toHaveLength(88);
  });

  it('shows the default and the customized button', async (): Promise<void> => {
    await setup();
    const zIndexes: string[] = [
      ...document.querySelectorAll<HTMLElement>('ngx-scroll-top'),
    ].map((button: HTMLElement): string => button.style.zIndex);

    expect(zIndexes).toEqual(['999', '1']);
    expectAccessibleNames(document);
  });
});
