import { ElementHandle, Page } from 'puppeteer';

export const sleep = (seconds: number) =>
  new Promise(resolve => setTimeout(resolve, seconds * 1000));

const validTag = (value: unknown) => {
  const validTagNames = ['A', 'BUTTON', 'CHECKBOX'];
  return (
    typeof value === 'string' && validTagNames.includes(value.toUpperCase())
  );
};

const interactiveTag = async (
  page: Page,
  element: ElementHandle<Node>,
): Promise<boolean> => {
  const tagNames = await page.evaluate(
    (el: Node) =>
      el instanceof Element ? [el.tagName, el.getAttribute('role')] : [],
    element,
  );
  return tagNames.some(tagName => validTag(tagName));
};

export const closestInteractiveElement = async (
  page: Page,
  element: ElementHandle<Element>,
): Promise<ElementHandle<Element> | null> => {
  let current: ElementHandle<Element> | null = element;
  for (let i = 0; current && i < 4; i++) {
    if (await interactiveTag(page, current)) {
      return current;
    }
    const parent = await current.getProperty('parentElement');
    current = parent.asElement() as ElementHandle<Element> | null;
  }
  return null;
};
