import type { DocumentNode } from '@maily-to/shared';
import { parse } from 'node-html-parser';
import { describe, expect, it } from 'vite-plus/test';

import { render } from '../src/index';

function directed(dir?: string) {
  return {
    type: 'doc',
    attrs: { version: 2, ...(dir ? { dir } : {}) },
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] },
    ],
  } as DocumentNode;
}

async function getHtmlDir(document: DocumentNode) {
  return parse(await render(document))
    .querySelector('html')
    ?.getAttribute('dir');
}

const CASES = [
  {
    dir: 'rtl',
    expected: 'rtl',
    name: 'carries the document text direction onto the email',
  },
  {
    dir: undefined,
    expected: 'ltr',
    name: 'leaves the direction alone when the document sets none',
  },
];

describe('direction', () => {
  // React Email's `Html` defaults `dir` to ltr, so an editor set to rtl renders a
  // left-to-right email unless the document's own direction is passed through.
  for (const { dir, expected, name } of CASES) {
    it(name, async () => {
      expect(await getHtmlDir(directed(dir))).toBe(expected);
    });
  }

  it('gives the body the direction and language of the email', async () => {
    const withBody = (dir?: string) => {
      const document = directed(dir);

      return {
        ...document,
        content: [{ type: 'body', content: document.content }],
      } as DocumentNode;
    };
    const getBody = (html: string) => {
      const root = parse(html);

      return ['body', 'body td'].map((selector) => {
        const element = root.querySelector(selector);

        return [element?.getAttribute('dir'), element?.getAttribute('lang')];
      });
    };

    expect({
      document: getBody(await render(withBody('rtl'))),
      htmlProps: getBody(
        await render(withBody(), { htmlProps: { dir: 'rtl', lang: 'ar' } })
      ),
      unset: getBody(await render(withBody())),
    }).toEqual({
      document: [
        ['rtl', 'en'],
        ['rtl', 'en'],
      ],
      htmlProps: [
        ['rtl', 'ar'],
        ['rtl', 'ar'],
      ],
      unset: [
        ['ltr', 'en'],
        ['ltr', 'en'],
      ],
    });
  });
});
