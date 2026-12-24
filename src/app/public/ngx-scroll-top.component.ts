import {
  Component,
  DestroyRef,
  InputSignal,
  Signal,
  WritableSignal,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';

import { FadeStateEnum } from './fade-state';

/** How long a fade takes. The template passes it on to the animation. */
const ANIMATION_MS: number = 200;

/** Default padding from screen edges. */
const DEFAULT_PADDING: string = '16px';

/**
 * Button that appears once the page is scrolled down far enough and scrolls it
 * back to the top.
 */
@Component({
  host: {
    '[style.bottom]': 'styleBottom()',
    '[style.color]': 'fontColor()',
    '[style.font-size]': 'fontSize()',
    '[style.height]': 'height()',
    '[style.left]': 'styleLeft()',
    '[style.right]': 'styleRight()',
    '[style.width]': 'width()',
    '[style.z-index]': 'zIndex()',
    '(window:resize)': 'updateButton()',
    '(window:scroll)': 'updateButton()',
  },
  selector: 'ngx-scroll-top',
  styleUrl: './ngx-scroll-top.component.scss',
  templateUrl: './ngx-scroll-top.component.html',
})
export class NgxScrollTopComponent {
  public constructor() {
    inject(DestroyRef).onDestroy((): void => {
      this.cancelFadeIn();
      this.cancelFadeOut();
    });

    // Runs once the page is there, and again when one of these inputs changes.
    afterRenderEffect((): void => {
      this.bottomOffset();
      this.displayAtYPosition();
      untracked((): void => {
        this.updateButton();
      });
    });
  }

  /** Set while the fade-in waits for the button to be in the DOM. */
  private animationFrameId?: number;

  /** Set once a fade-out has started. */
  private fadeTimeout?: ReturnType<typeof setTimeout>;

  /**
   * Background color of the back to top button (hex string).
   *
   * Default: `'#0D58C0'` (dark-blue)
   *
   * Example: `'#000'` or `'black'`
   *
   * Tip: Define any `'x'` css property available for `'background-color: x'`
   */
  public readonly backgroundColor: InputSignal<string> =
    input<string>('#0D58C0');

  /**
   * Offset `px` from bottom of page when scrolled to bottom. For example this
   * can be used to make sure the back to top button never overlaps a footer.
   *
   * Default: `'0px'`
   *
   * Example: `'250px'` or `250` because my footer is 250px in height
   */
  public readonly bottomOffset: InputSignal<number | string> = input<
    number | string
  >('0px');

  /**
   * The back to top button will not be displayed until the user scrolls to the
   * provided Y (vertical `px`) coordinate on the page.
   *
   * Default: `'420px'`
   *
   * Example: `'100px'` or `100`
   */
  public readonly displayAtYPosition: InputSignal<number | string> = input<
    number | string
  >('420px');

  /**
   * The font color for the nested content within the back to top button.
   *
   * Default: `'#FFFFFF'` (white)
   *
   * Example: `'#000'` or `'black'`
   *
   * Tip: Define any `'x'` css property available for `'color: x'`
   */
  public readonly fontColor: InputSignal<string> = input<string>('#FFFFFF');

  /**
   * The font size for the nested content within the back to top button.
   *
   * Default: `'16px'`
   *
   * Example: `'2rem'` or `'32px'`
   *
   * Tip: Define any `'x'` css property available for `'font-size: x'`
   */
  public readonly fontSize: InputSignal<string> = input<string>('16px');

  /**
   * Height of back to top button in string format.
   *
   * @example `'32px'` or `'2rem'`
   */
  public readonly height: InputSignal<string> = input<string>('40px');

  /**
   * Position on-screen where the back to top button is displayed.
   *
   * Default: `'right'`
   */
  public readonly position: InputSignal<'left' | 'right'> = input<
    'left' | 'right'
  >('right');

  /**
   * Width of back to top button in string format.
   *
   * @example `'32px'` or `'2rem'`
   */
  public readonly width: InputSignal<string> = input<string>('40px');

  /**
   * Style the `z-index` for the back to top button as needed for correct layer
   * height adjustment. This can be useful when working with sticky headers.
   *
   * Default: `999`
   */
  public readonly zIndex: InputSignal<number> = input<number>(999);

  protected readonly animationMs: number = ANIMATION_MS;

  protected readonly fadeState: WritableSignal<FadeStateEnum> =
    signal<FadeStateEnum>(FadeStateEnum.IDLE);

  protected readonly FadeStateEnum = FadeStateEnum;

  /**
   * Whether button should be rendered in DOM.
   * It stays true during fade-in/fade-out, so animation runs.
   */
  protected readonly shouldRenderButton: WritableSignal<boolean> =
    signal<boolean>(false);

  protected readonly styleBottom: WritableSignal<string> =
    signal<string>(DEFAULT_PADDING);

  protected readonly styleLeft: Signal<string> = computed<string>((): string =>
    this.position() === 'left' ? DEFAULT_PADDING : 'unset',
  );

  protected readonly styleRight: Signal<string> = computed<string>(
    (): string => (this.position() === 'left' ? 'unset' : DEFAULT_PADDING),
  );

  /** Scroll smoothly to the top of the window. */
  public scrollTop(): void {
    window.scroll({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  }

  /** Shows, hides and moves the button to match how far the page is scrolled. */
  protected updateButton(): void {
    if (window.scrollY > parsePxStringToInt(this.displayAtYPosition())) {
      this.show();
    } else {
      this.hide();
    }

    this.updatePosition();
  }

  private cancelFadeIn(): void {
    if (this.animationFrameId !== undefined) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = undefined;
    }
  }

  private cancelFadeOut(): void {
    clearTimeout(this.fadeTimeout);
    this.fadeTimeout = undefined;
  }

  private hide(): void {
    if (this.fadeState() === FadeStateEnum.FADING_IN) {
      this.fadeState.set(FadeStateEnum.FADING_OUT);
      this.fadeTimeout = setTimeout((): void => {
        this.fadeState.set(FadeStateEnum.IDLE);
        this.shouldRenderButton.set(false);
      }, ANIMATION_MS);
    } else if (this.fadeState() === FadeStateEnum.IDLE) {
      // Nobody has seen the button yet, so there is nothing to fade out.
      this.cancelFadeIn();
      this.shouldRenderButton.set(false);
    }
  }

  private show(): void {
    if (this.fadeState() === FadeStateEnum.FADING_OUT) {
      // Somebody scrolled back down before the button was gone.
      this.cancelFadeOut();
      this.fadeState.set(FadeStateEnum.FADING_IN);
    } else if (!this.shouldRenderButton()) {
      this.shouldRenderButton.set(true);
      this.animationFrameId = requestAnimationFrame((): void => {
        this.animationFrameId = undefined;
        this.fadeState.set(FadeStateEnum.FADING_IN);
      });
    }
  }

  /** Dynamically update the button position based on scroll and offsets. */
  private updatePosition(): void {
    if (!this.shouldRenderButton()) {
      this.styleBottom.set(DEFAULT_PADDING);
      return;
    }

    try {
      const { document, scrollY }: Window = window;
      const { clientHeight, scrollHeight }: HTMLElement =
        document.documentElement;
      const bottomY: number = scrollHeight - clientHeight;
      const bottomOffset: number = parsePxStringToInt(this.bottomOffset());
      const distanceFromBottom: number = bottomY - scrollY;
      const padding: number = parsePxStringToInt(DEFAULT_PADDING);
      /** How much of the offset the window shows. */
      const overlap: number = bottomOffset - distanceFromBottom;

      this.styleBottom.set(
        overlap > 0 ? `${overlap + padding}px` : DEFAULT_PADDING,
      );
    } catch (error: unknown) {
      console.warn(
        'Failed to update back to top button position dynamically.',
        error,
      );
      this.styleBottom.set(DEFAULT_PADDING);
    }
  }
}

/**
 * Convert a px string or number into a number.
 *
 * @param value - string/number that could be '40px', '16', 32, etc.
 * @returns parsed integer value.
 */
function parsePxStringToInt(value: number | string): number {
  return parseInt(value.toString(), 10);
}
