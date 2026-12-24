import { Component, WritableSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { MockInstance } from 'vitest';

import { expectAccessibleNames, getHost, queryElement } from 'src/app/testing';

import { NgxScrollTopComponent } from './ngx-scroll-top.component';

/** A page with a button whose inputs a test can change. */
@Component({
  imports: [NgxScrollTopComponent],
  selector: 'ngx-example',
  template: `
    <ngx-scroll-top
      [backgroundColor]="backgroundColor()"
      [bottomOffset]="bottomOffset()"
      [displayAtYPosition]="threshold()"
      [fontColor]="fontColor()"
      [position]="position()"
      [zIndex]="zIndex()"
    >
      <span class="projected">Top</span>
    </ngx-scroll-top>
  `,
})
class Example {
  public readonly backgroundColor: WritableSignal<string> =
    signal<string>('red');
  public readonly bottomOffset: WritableSignal<number | string> = signal<
    number | string
  >('0px');
  public readonly fontColor: WritableSignal<string> = signal<string>('white');
  public readonly position: WritableSignal<'left' | 'right'> = signal<
    'left' | 'right'
  >('right');
  public readonly threshold: WritableSignal<number | string> = signal<
    number | string
  >(100);
  public readonly zIndex: WritableSignal<number> = signal<number>(999);
}

interface TestPage {
  element: HTMLElement;
  fixture: ComponentFixture<Example>;
  host: Example;
}

function setScrollY(value: number): void {
  Object.defineProperty(window, 'scrollY', { configurable: true, value });
}

/** Gives the page a height, because jsdom does no layout. */
function setPageHeight(scrollHeight: number, clientHeight: number): void {
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(
    scrollHeight,
  );
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(
    clientHeight,
  );
}

function findButton(): HTMLButtonElement | null {
  return document.querySelector('button');
}

function getButton(): HTMLButtonElement {
  return queryElement(document, 'button', HTMLButtonElement);
}

async function setup(scrollY: number = 0): Promise<TestPage> {
  setScrollY(scrollY);
  const fixture: ComponentFixture<Example> = TestBed.createComponent(Example);
  await fixture.whenStable();

  return {
    element: queryElement(document, 'ngx-scroll-top', HTMLElement),
    fixture,
    host: fixture.componentInstance,
  };
}

async function scrollTo({ fixture }: TestPage, scrollY: number): Promise<void> {
  setScrollY(scrollY);
  window.dispatchEvent(new Event('scroll'));
  await fixture.whenStable();
}

/** Scrolls down until the button has faded in. */
async function showButton(page: TestPage): Promise<void> {
  await scrollTo(page, 500);
  await vi.waitFor((): void => {
    expect(getButton().className).toBe('fade-in');
  });
}

describe('NgxScrollTopComponent', (): void => {
  afterEach((): void => {
    setScrollY(0);
    vi.restoreAllMocks();
  });

  it('starts hidden', async (): Promise<void> => {
    await setup();

    expect(findButton()).toBeNull();
  });

  it('shows at once on a page that is already scrolled', async (): Promise<void> => {
    await setup(500);

    expect(findButton()).not.toBeNull();
  });

  it('stays hidden when scrolled less than the threshold', async (): Promise<void> => {
    const page: TestPage = await setup();

    await scrollTo(page, 50);

    expect(findButton()).toBeNull();
  });

  it('shows after a window scroll past the threshold', async (): Promise<void> => {
    const page: TestPage = await setup();

    await scrollTo(page, 500);

    expect(getButton().getAttribute('aria-label')).toBe('Scroll to top');
    expectAccessibleNames(document);
  });

  it('reads the threshold from a px string', async (): Promise<void> => {
    const page: TestPage = await setup();
    page.host.threshold.set('600px');
    await page.fixture.whenStable();

    await scrollTo(page, 500);
    expect(findButton()).toBeNull();

    await scrollTo(page, 601);
    expect(findButton()).not.toBeNull();
  });

  it('fades in once the button has rendered', async (): Promise<void> => {
    const page: TestPage = await setup();

    await scrollTo(page, 500);
    expect(getButton().className).toBe('not-rendered');

    await vi.waitFor((): void => {
      expect(getButton().className).toBe('fade-in');
    });
  });

  it('fades out and leaves the page after scrolling back up', async (): Promise<void> => {
    const page: TestPage = await setup();
    await showButton(page);

    await scrollTo(page, 0);
    expect(getButton().className).toBe('fade-out');

    await vi.waitFor((): void => {
      expect(findButton()).toBeNull();
    });
  });

  it('shows again after it has faded out', async (): Promise<void> => {
    const page: TestPage = await setup();
    await showButton(page);
    await scrollTo(page, 0);
    await vi.waitFor((): void => {
      expect(findButton()).toBeNull();
    });

    await scrollTo(page, 500);
    expect(getButton().className).toBe('not-rendered');

    await vi.waitFor((): void => {
      expect(getButton().className).toBe('fade-in');
    });
  });

  it('stays when scrolled back down while it fades out', async (): Promise<void> => {
    const page: TestPage = await setup();
    await showButton(page);

    await scrollTo(page, 0);
    expect(getButton().className).toBe('fade-out');
    await scrollTo(page, 500);
    expect(getButton().className).toBe('fade-in');

    // Longer than the fade-out, which would have removed it by then.
    await new Promise<void>((resolve: () => void): void => {
      setTimeout(resolve, 300);
    });
    expect(getButton().className).toBe('fade-in');
  });

  it('fades out once however often the page scrolls', async (): Promise<void> => {
    const page: TestPage = await setup();
    await showButton(page);
    const startTimer: MockInstance<typeof setTimeout> = vi.spyOn(
      window,
      'setTimeout',
    );

    await scrollTo(page, 50);
    await scrollTo(page, 20);
    await scrollTo(page, 0);

    expect(
      startTimer.mock.calls.filter(
        ([, delay]: Parameters<typeof setTimeout>): boolean => delay === 200,
      ),
    ).toHaveLength(1);
  });

  it('leaves at once when its fade-in never started', async (): Promise<void> => {
    const page: TestPage = await setup();
    // A background tab holds back animation frames.
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(42);
    const cancel: MockInstance<typeof cancelAnimationFrame> = vi.spyOn(
      window,
      'cancelAnimationFrame',
    );
    await scrollTo(page, 500);

    await scrollTo(page, 0);

    expect(findButton()).toBeNull();
    expect(cancel).toHaveBeenCalledWith(42);
  });

  it('starts no fade-in after it is destroyed', async (): Promise<void> => {
    const page: TestPage = await setup();
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(42);
    const cancel: MockInstance<typeof cancelAnimationFrame> = vi.spyOn(
      window,
      'cancelAnimationFrame',
    );
    await scrollTo(page, 500);

    page.fixture.destroy();

    expect(cancel).toHaveBeenCalledWith(42);
  });

  it('ends no fade-out after it is destroyed', async (): Promise<void> => {
    const page: TestPage = await setup();
    await showButton(page);
    const startTimer: MockInstance<typeof setTimeout> = vi.spyOn(
      window,
      'setTimeout',
    );
    const cancelTimer: MockInstance<typeof clearTimeout> = vi.spyOn(
      window,
      'clearTimeout',
    );
    setScrollY(0);
    window.dispatchEvent(new Event('scroll'));
    const fadeOut: unknown = startTimer.mock.results.find(
      (_result: unknown, index: number): boolean =>
        startTimer.mock.calls[index]?.[1] === 200,
    )?.value;

    page.fixture.destroy();

    expect(fadeOut).toBeDefined();
    expect(cancelTimer).toHaveBeenCalledWith(fadeOut);
  });

  it('scrolls to the top when the button is clicked', async (): Promise<void> => {
    const page: TestPage = await setup();
    // jsdom does not implement scrolling.
    const scroll: MockInstance = vi
      .spyOn(window, 'scroll')
      .mockImplementation((): void => undefined);
    await scrollTo(page, 500);

    getButton().click();

    expect(scroll).toHaveBeenCalledExactlyOnceWith({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  });

  it('applies the position input to the host styles', async (): Promise<void> => {
    const { element, fixture, host }: TestPage = await setup();
    expect(element.style.right).toBe('16px');
    expect(element.style.left).toBe('unset');

    host.position.set('left');
    await fixture.whenStable();

    expect(element.style.left).toBe('16px');
    expect(element.style.right).toBe('unset');
  });

  it('applies the theme inputs to the host and button styles', async (): Promise<void> => {
    const page: TestPage = await setup();
    const { element, fixture, host }: TestPage = page;
    await scrollTo(page, 500);
    expect(element.style.color).toBe('white');
    expect(element.style.zIndex).toBe('999');
    expect(getButton().style.backgroundColor).toBe('red');

    host.fontColor.set('black');
    host.backgroundColor.set('blue');
    host.zIndex.set(5);
    await fixture.whenStable();

    expect(element.style.color).toBe('black');
    expect(element.style.zIndex).toBe('5');
    expect(getButton().style.backgroundColor).toBe('blue');
  });

  it('moves up to clear the bottom offset at the end of the page', async (): Promise<void> => {
    const page: TestPage = await setup();
    page.host.bottomOffset.set(250);
    setPageHeight(2000, 800);

    await scrollTo(page, 500);
    expect(page.element.style.bottom).toBe('16px');

    await scrollTo(page, 1100);
    expect(page.element.style.bottom).toBe('166px');

    await scrollTo(page, 1200);
    expect(page.element.style.bottom).toBe('266px');
  });

  it('never moves down for a height in another unit', async (): Promise<void> => {
    setPageHeight(2000, 800);
    setScrollY(500);
    const fixture: ComponentFixture<NgxScrollTopComponent> =
      TestBed.createComponent(NgxScrollTopComponent);
    fixture.componentRef.setInput('bottomOffset', 250);
    fixture.componentRef.setInput('height', '3rem');
    await fixture.whenStable();

    // The footer begins right below the window.
    setScrollY(940);
    window.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();

    expect(getHost(fixture).style.bottom).toBe('16px');
  });

  it('moves up when the window grows into the bottom offset', async (): Promise<void> => {
    const page: TestPage = await setup();
    page.host.bottomOffset.set(250);
    setPageHeight(2000, 800);
    await scrollTo(page, 900);
    expect(page.element.style.bottom).toBe('16px');

    setPageHeight(2000, 1000);
    window.dispatchEvent(new Event('resize'));
    await page.fixture.whenStable();

    expect(page.element.style.bottom).toBe('166px');
  });

  it('follows its inputs without a scroll', async (): Promise<void> => {
    const page: TestPage = await setup();
    setPageHeight(2000, 800);
    await showButton(page);
    await scrollTo(page, 1200);
    expect(page.element.style.bottom).toBe('16px');

    page.host.bottomOffset.set(250);
    await page.fixture.whenStable();
    expect(page.element.style.bottom).toBe('266px');

    page.host.threshold.set(1500);
    await page.fixture.whenStable();
    expect(getButton().className).toBe('fade-out');
  });

  it('keeps the default position without a number as the offset', async (): Promise<void> => {
    const page: TestPage = await setup();
    page.host.bottomOffset.set('auto');
    setPageHeight(2000, 800);

    await scrollTo(page, 1200);

    expect(page.element.style.bottom).toBe('16px');
  });

  it('keeps the default position when the page cannot be measured', async (): Promise<void> => {
    const page: TestPage = await setup();
    const problem: Error = new Error('No layout.');
    vi.spyOn(
      document.documentElement,
      'scrollHeight',
      'get',
    ).mockImplementation((): never => {
      throw problem;
    });
    const warn: MockInstance<typeof console.warn> = vi
      .spyOn(console, 'warn')
      .mockImplementation((): void => undefined);

    await scrollTo(page, 500);

    expect(page.element.style.bottom).toBe('16px');
    expect(warn).toHaveBeenCalledWith(
      'Failed to update back to top button position dynamically.',
      problem,
    );
  });

  it('renders projected content in place of the default icon', async (): Promise<void> => {
    const page: TestPage = await setup();

    await scrollTo(page, 500);

    expect(
      queryElement(getButton(), '.projected', HTMLSpanElement).textContent,
    ).toBe('Top');
    expect(document.querySelector('svg.default-content')).toBeNull();
  });

  it('shows the default icon without projected content', async (): Promise<void> => {
    setScrollY(500);
    const fixture: ComponentFixture<NgxScrollTopComponent> =
      TestBed.createComponent(NgxScrollTopComponent);
    await fixture.whenStable();

    expect(
      queryElement(getButton(), 'svg.default-content', SVGElement).tagName,
    ).toBe('svg');
  });
});
