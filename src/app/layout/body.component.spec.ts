import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { queryElement } from 'src/app/testing';

import { BodyComponent } from './body.component';

@Component({
  selector: 'ngx-body-test-host',
  imports: [BodyComponent],
  template: '<ngx-body><p>Content</p></ngx-body>',
})
class TestHostComponent {}

describe('BodyComponent', (): void => {
  it('shows the content it is given', (): void => {
    const fixture: ComponentFixture<TestHostComponent> =
      TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    expect(
      queryElement(document, 'ngx-body > p', HTMLParagraphElement).textContent,
    ).toBe('Content');
  });
});
