import type { DocumentNode } from '@maily-to/shared';
import { describe, expect, it } from 'vite-plus/test';

import { links } from '../src/index';

function documentWith(content: DocumentNode['content']): DocumentNode {
  return { type: 'doc', attrs: { version: 2 }, content };
}

describe('link', () => {
  it('collects the hrefs of every link mark in the document', () => {
    const document = documentWith([
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Home',
            marks: [{ type: 'link', attrs: { href: 'https://example.com' } }],
          },
        ],
      },
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Docs',
            marks: [
              { type: 'link', attrs: { href: 'https://example.com/docs' } },
            ],
          },
        ],
      },
    ]);

    expect([...links(document)]).toEqual([
      'https://example.com',
      'https://example.com/docs',
    ]);
  });

  it('collects button, link card, and image links from nested blocks', () => {
    const button = (url: string) => ({
      type: 'button',
      attrs: { url, align: 'left', kind: 'filled' },
      content: [{ type: 'text', text: 'Go' }],
    });
    const document = {
      type: 'doc',
      attrs: { version: 2 },
      content: [
        button('https://example.com/top'),
        { type: 'section', content: [button('https://example.com/section')] },
        {
          type: 'columns',
          content: [
            { type: 'column', content: [button('https://example.com/column')] },
          ],
        },
        { type: 'repeat', content: [button('https://example.com/repeat')] },
        {
          type: 'section',
          content: [
            { type: 'linkCard', attrs: { link: 'https://example.com/card' } },
            {
              type: 'image',
              attrs: {
                src: 'https://example.com/image.png',
                externalLink: 'https://example.com/image',
              },
            },
            {
              type: 'paragraph',
              content: [
                {
                  type: 'inlineImage',
                  attrs: {
                    src: 'https://example.com/icon.png',
                    externalLink: 'https://example.com/icon',
                  },
                },
              ],
            },
          ],
        },
      ],
    };

    expect([...links(document)]).toEqual([
      'https://example.com/top',
      'https://example.com/section',
      'https://example.com/column',
      'https://example.com/repeat',
      'https://example.com/card',
      'https://example.com/image',
      'https://example.com/icon',
    ]);
  });

  it('skips blocks with an empty, missing, or variable link', () => {
    const document = {
      type: 'doc',
      content: [
        { type: 'button', attrs: { url: '' }, content: [] },
        { type: 'button', content: [] },
        { type: 'button', attrs: { url: 'cta_url' }, content: [] },
        { type: 'linkCard', attrs: { link: null } },
        { type: 'image', attrs: { src: 'https://example.com/image.png' } },
      ],
    };

    expect([...links(document)]).toEqual([]);
  });

  it('deduplicates repeated hrefs and drops invalid ones', () => {
    const document = documentWith([
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Once',
            marks: [{ type: 'link', attrs: { href: 'https://example.com' } }],
          },
          {
            type: 'text',
            text: 'Twice',
            marks: [{ type: 'link', attrs: { href: 'https://example.com' } }],
          },
          {
            type: 'text',
            text: 'Broken',
            marks: [{ type: 'link', attrs: { href: 'not a url' } }],
          },
          {
            type: 'text',
            text: 'Bold',
            marks: [{ type: 'bold' }],
          },
        ],
      },
    ]);

    expect([...links(document)]).toEqual(['https://example.com']);
  });

  it('returns nothing for a value that is not a Maily node', () => {
    expect([...links({ type: 'unknown' })]).toEqual([]);
  });
});
