import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { getHost } from './get-host';

@Component({ selector: 'ngx-example', template: '' })
class Example {}

function setup(): ComponentFixture<Example> {
  return TestBed.createComponent(Example);
}

describe('getHost', (): void => {
  it('returns the element of the component', (): void => {
    expect(getHost(setup())).toBeInstanceOf(HTMLElement);
  });

  it('fails when the host is something else', (): void => {
    const fixture: ComponentFixture<Example> = setup();
    fixture.nativeElement = document.createTextNode('');

    expect((): void => {
      getHost(fixture);
    }).toThrow('The host of this fixture is not an HTML element.');
  });
});
