import { ComponentFixture, TestBed } from '@angular/core/testing';

import { expectAccessibleNames, queryElement } from 'src/app/testing';

import { HeaderComponent } from './header.component';

function setup(): HTMLElement {
  const fixture: ComponentFixture<HeaderComponent> =
    TestBed.createComponent(HeaderComponent);
  fixture.detectChanges();

  return queryElement(document, 'mat-toolbar', HTMLElement);
}

describe('HeaderComponent', (): void => {
  it('links to the website and the repository by name', (): void => {
    const toolbar: HTMLElement = setup();

    expect(toolbar.querySelectorAll('a[href]')).toHaveLength(2);
    expectAccessibleNames(toolbar);
  });
});
