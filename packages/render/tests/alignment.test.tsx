import type { DocumentNode } from '@maily-to/shared';
import { parse } from 'node-html-parser';
import { describe, expect, it } from 'vite-plus/test';

import { render } from '../src/index';

async function getAlignment(type: 'section' | 'table', style: string) {
  const paragraph = {
    type: 'paragraph',
    content: [{ type: 'text', text: 'Hello' }],
  };
  const row = {
    type: 'tableRow',
    attrs: {},
    content: [{ type: 'tableCell', attrs: {}, content: [paragraph] }],
  };
  const doc = {
    type: 'doc',
    attrs: { version: 2 },
    content: [
      {
        type,
        attrs: { style: `${style};color:#010203` },
        content: [type === 'table' ? row : paragraph],
      },
    ],
  } as DocumentNode;

  return parse(await render(doc))
    .querySelectorAll('table')
    .find((table) => table.getAttribute('style')?.includes('#010203'))
    ?.getAttribute('align');
}

describe('alignment from auto margins', () => {
  it.each([
    ['margin:0 auto', 'center'],
    ['margin:auto', 'center'],
    ['margin:8px auto 16px', 'center'],
    ['margin:0 0 0 auto', 'right'],
    ['margin:0 auto 0 0', 'left'],
    ['margin-left:auto;margin-right:auto', 'center'],
    ['margin-left:auto', 'right'],
  ])('aligns a section and a table with %s', async (style, expected) => {
    expect(await getAlignment('section', style)).toBe(expected);
    expect(await getAlignment('table', style)).toBe(expected);
  });

  it('keeps the default without auto margins', async () => {
    expect(await getAlignment('section', 'margin:0 8px')).toBe('left');
    expect(await getAlignment('table', 'margin:0 8px')).toBeUndefined();
  });
});
