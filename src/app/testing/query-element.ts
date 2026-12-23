/**
 * Finds an element and checks what kind it is, so a test needs no cast. Fails
 * the test when the element is missing or is something else.
 */
export function queryElement<T extends Element>(
  root: ParentNode,
  selector: string,
  type: new () => T,
): T {
  const element: Element | null = root.querySelector(selector);

  if (!(element instanceof type)) {
    throw new Error(`Expected "${selector}" to be a ${type.name}.`);
  }

  return element;
}
