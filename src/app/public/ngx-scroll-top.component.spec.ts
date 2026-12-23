import { Component, WritableSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { MockInstance } from 'vitest';

import { expectAccessibleNames, queryElement } from 'src/app/testing';

import { NgxScrollTopComponent } from './ngx-scroll-top.component';

@Component({
  selector: 'ngx-scroll-top-test-host',
  imports: [NgxScrollTopComponent],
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
class TestHostComponent {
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
  fixture: ComponentFixture<TestHostComponent>;
  host: TestHostComponent;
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
  const fixture: ComponentFixture<TestHostComponent> =
    TestBed.createComponent(TestHostComponent);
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

    await showButton(page);

    expect(findButton()).not.toBeNull();
  });

  it('drops the frame of an earlier fade-in that never ran', async (): Promise<void> => {
    const page: TestPage = await setup();
    // A background tab holds back animation frames but not timers.
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(42);
    const cancel: MockInstance<typeof cancelAnimationFrame> = vi.spyOn(
      window,
      'cancelAnimationFrame',
    );
    await scrollTo(page, 500);
    await scrollTo(page, 0);
    await vi.waitFor((): void => {
      expect(findButton()).toBeNull();
    });
    cancel.mockClear();

    await scrollTo(page, 500);

    expect(cancel).toHaveBeenCalledWith(42);
  });

  it('runs nothing after it is destroyed', async (): Promise<void> => {
    const page: TestPage = await setup();
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(42);
    const cancelFrame: MockInstance<typeof cancelAnimationFrame> = vi.spyOn(
      window,
      'cancelAnimationFrame',
    );
    const startTimer: MockInstance<typeof setTimeout> = vi.spyOn(
      window,
      'setTimeout',
    );
    const cancelTimer: MockInstance<typeof clearTimeout> = vi.spyOn(
      window,
      'clearTimeout',
    );
    await scrollTo(page, 500);
    startTimer.mockClear();
    setScrollY(0);
    window.dispatchEvent(new Event('scroll'));
    const fadeOut: unknown = startTimer.mock.results.find(
      (_result: unknown, index: number): boolean =>
        startTimer.mock.calls[index]?.[1] === 200,
    )?.value;

    page.fixture.destroy();

    expect(cancelFrame).toHaveBeenCalledWith(42);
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
