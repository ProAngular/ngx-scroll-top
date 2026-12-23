import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { queryElement } from 'src/app/testing';

import { Body } from './body';

/** A page that puts something into the body. */
@Component({
  imports: [Body],
  selector: 'ngx-example',
  template: '<ngx-body><p>Content</p></ngx-body>',
})
class Example {}

describe('Body', (): void => {
  it('shows the content it is given', async (): Promise<void> => {
    const fixture: ComponentFixture<Example> = TestBed.createComponent(Example);
    await fixture.whenStable();

    expect(
      queryElement(document, 'main > p', HTMLParagraphElement).textContent,
    ).toBe('Content');
  });
});
