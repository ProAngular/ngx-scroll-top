import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { expectAccessibleNames, queryElement } from 'src/app/testing';

import { AppComponent } from './app.component';

async function setup(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture: ComponentFixture<AppComponent> =
    TestBed.createComponent(AppComponent);
  await fixture.whenStable();

  return queryElement(document, 'ngx-body', HTMLElement);
}

describe('AppComponent', (): void => {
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
