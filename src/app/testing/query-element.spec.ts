import { queryElement } from './query-element';

function setup(): HTMLElement {
  const root: HTMLElement = document.createElement('div');
  root.innerHTML = '<button>Save</button>';

  return root;
}

describe('queryElement', (): void => {
  it('returns the element with its own type', (): void => {
    const button: HTMLButtonElement = queryElement(
      setup(),
      'button',
      HTMLButtonElement,
    );

    expect(button.textContent).toBe('Save');
  });

  it('fails when the element is missing', (): void => {
    expect((): void => {
      queryElement(setup(), 'input', HTMLInputElement);
    }).toThrow('Expected "input" to be a HTMLInputElement.');
  });

  it('fails when the element is something else', (): void => {
    expect((): void => {
      queryElement(setup(), 'button', HTMLInputElement);
    }).toThrow('Expected "button" to be a HTMLInputElement.');
  });
});
