import { Maily, render, htmlToPlainText } from './index';
import { Preheader } from './preheader';

describe('render', () => {
  it('should replace variables with values', async () => {
    const content = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'variable',
              attrs: {
                id: 'name',
                fallback: 'Buddy',
              },
            },
          ],
        },
      ],
    };

    const maily = new Maily(content);
    maily.setVariableValue('name', 'John Doe');
    const result = await maily.render({
      plainText: true,
    });

    expect(result).toMatchInlineSnapshot(`"John Doe"`);
  });

  it('should replace variables with default formatted value', async () => {
    const content = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'variable',
              attrs: {
                id: 'name',
                fallback: 'Buddy',
              },
            },
          ],
        },
      ],
    };
    const result = await render(content, {
      plainText: true,
    });
    expect(result).toMatchInlineSnapshot(`"{{name,fallback=Buddy}}"`);
  });

  it('should replace variables formatter with custom formatter', async () => {
    const content = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'variable',
              attrs: {
                id: 'name',
                fallback: 'Buddy',
              },
            },
          ],
        },
      ],
    };

    const maily = new Maily(content);
    maily.setVariableFormatter((options) => {
      const { fallback, variable } = options;
      return `[${variable},fallback=${fallback}]`;
    });
    const result = await maily.render({
      plainText: true,
    });

    expect(result).toMatchInlineSnapshot(`"[name,fallback=Buddy]"`);
  });

  it('should replace variables with fallback value', async () => {
    const content = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'variable',
              attrs: {
                id: 'name',
                fallback: 'Buddy',
              },
            },
          ],
        },
      ],
    };

    const maily = new Maily(content);
    maily.setShouldReplaceVariableValues(true);
    const result = await maily.render({
      plainText: true,
    });

    expect(result).toMatchInlineSnapshot(`"Buddy"`);
  });

  it('should replace links with setLinkValue value', async () => {
    const content = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          attrs: {
            textAlign: 'left',
          },
          content: [
            {
              type: 'text',
              marks: [
                {
                  type: 'link',
                  attrs: {
                    href: 'https://maily.to',
                    target: '_blank',
                    rel: 'noopener noreferrer nofollow',
                    class: null,
                  },
                },
              ],
              text: 'maily.to',
            },
          ],
        },
      ],
    };

    const maily = new Maily(content);
    maily.setLinkValue('https://maily.to', 'https://maily.to/playground');
    const result = await maily.render({
      plainText: true,
    });

    expect(result).toMatchInlineSnapshot(
      `"maily.to https://maily.to/playground"`
    );
  });

  it('should collect links from nested blocks in document order', () => {
    const button = (url: string) => ({
      type: 'button',
      attrs: { url, text: 'Go' },
    });
    const linked = (href: string) => ({
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'Go',
          marks: [{ type: 'link', attrs: { href } }],
        },
      ],
    });
    const maily = new Maily({
      type: 'doc',
      content: [
        { type: 'section', content: [button('https://a.com')] },
        {
          type: 'columns',
          content: [{ type: 'column', content: [button('https://b.com')] }],
        },
        { type: 'repeat', content: [button('https://c.com')] },
        { type: 'show', content: [button('https://d.com')] },
        { type: 'footer', content: linked('https://e.com').content },
        {
          type: 'section',
          content: [linked('https://a.com'), button('mailto:x@a.com')],
        },
      ],
    });

    expect([...maily.getAllLinks()]).toEqual([
      'https://a.com',
      'https://b.com',
      'https://c.com',
      'https://d.com',
      'https://e.com',
    ]);
  });

  it('should collect link card links so they can be replaced', async () => {
    const maily = new Maily({
      type: 'doc',
      content: [
        {
          type: 'section',
          content: [
            {
              type: 'linkCard',
              attrs: { title: 'Docs', link: 'https://a.com' },
            },
          ],
        },
      ],
    });

    expect([...maily.getAllLinks()]).toEqual(['https://a.com']);

    maily.setLinkValue('https://a.com', 'https://b.com');
    expect(await maily.render()).toContain('href="https://b.com"');
  });

  it("should replace unsubscribe_url in button's href", async () => {
    const content = {
      type: 'doc',
      content: [
        {
          type: 'button',
          attrs: {
            mailyComponent: 'button',
            text: 'Unsubscribe',
            url: 'unsubscribe_url',
            isUrlVariable: true,
            alignment: 'left',
            variant: 'filled',
            borderRadius: 'smooth',
            buttonColor: 'rgb(0, 0, 0)',
            textColor: 'rgb(255, 255, 255)',
          },
        },
      ],
    };

    const maily = new Maily(content);
    maily.setVariableValue(
      'unsubscribe_url',
      'https://maily.to/unsubscribe_url'
    );
    const result = await maily.render({
      plainText: true,
    });

    expect(result).toMatchInlineSnapshot(
      `"Unsubscribe https://maily.to/unsubscribe_url"`
    );
  });

  it('should apply custom theme', async () => {
    const content = {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Custom Heading' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Custom Paragraph' }],
        },
      ],
    };

    const customTheme = {
      colors: {
        heading: 'rgb(255, 0, 0)',
        paragraph: 'rgb(0, 255, 0)',
      },
      fontSize: {
        paragraph: { size: '18px' },
      },
    };

    const maily = new Maily(content);
    maily.setTheme(customTheme);
    const result = await maily.render();

    expect(result).toContain('color:rgb(255, 0, 0)');
    expect(result).toContain('color:rgb(0, 255, 0)');
    expect(result).toContain('font-size:18px');
  });

  it('should remove preview header from text', async () => {
    const content = {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Empty Content' }],
        },
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'You will see me with the preview text' },
          ],
        },
      ],
    };

    const maily = new Maily(content);
    maily.setPreviewText('You will not see me!');

    const html = await maily.render();
    const text = await maily.render({ plainText: true });

    expect(text).toBe('EMPTY CONTENT\n\nYou will see me with the preview text');
    expect(html).toContain('You will not see me!');
    expect(html).toContain('data-skip-in-text="true"');
  });

  describe('paragraph text direction', () => {
    it('should render paragraph with RTL direction', async () => {
      const content = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            attrs: {
              textDirection: 'rtl',
            },
            content: [{ type: 'text', text: 'مرحبا بالعالم' }],
          },
        ],
      };

      const maily = new Maily(content);
      const result = await maily.render();

      expect(result).toContain('direction:rtl');
    });

    it('should render paragraph with LTR direction by default', async () => {
      const content = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Hello World' }],
          },
        ],
      };

      const maily = new Maily(content);
      const result = await maily.render();

      expect(result).not.toContain('direction:rtl');
    });

    it('should not add direction style for explicit LTR', async () => {
      const content = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            attrs: {
              textDirection: 'ltr',
            },
            content: [{ type: 'text', text: 'Hello World' }],
          },
        ],
      };

      const maily = new Maily(content);
      const result = await maily.render();

      expect(result).not.toContain('direction:rtl');
      expect(result).not.toContain('direction:ltr');
    });
  });

  describe('footer text direction', () => {
    it('should render footer with RTL direction', async () => {
      const content = {
        type: 'doc',
        content: [
          {
            type: 'footer',
            attrs: {
              textDirection: 'rtl',
            },
            content: [{ type: 'text', text: 'تذييل الصفحة' }],
          },
        ],
      };

      const maily = new Maily(content);
      const result = await maily.render();

      expect(result).toContain('direction:rtl');
    });

    it('should render footer with LTR direction by default', async () => {
      const content = {
        type: 'doc',
        content: [
          {
            type: 'footer',
            content: [{ type: 'text', text: 'Footer text' }],
          },
        ],
      };

      const maily = new Maily(content);
      const result = await maily.render();

      expect(result).not.toContain('direction:rtl');
    });
  });

  it('should resolve link URL variables from repeat item payload', async () => {
    const content = {
      type: 'doc',
      content: [
        {
          type: 'repeat',
          attrs: {
            each: 'links',
          },
          content: [
            {
              type: 'paragraph',
              attrs: {
                textAlign: 'left',
              },
              content: [
                {
                  type: 'text',
                  marks: [
                    {
                      type: 'link',
                      attrs: {
                        href: 'https://url',
                        target: '_blank',
                        rel: 'noopener noreferrer nofollow',
                        isUrlVariable: true,
                      },
                    },
                  ],
                  text: 'Click here',
                },
              ],
            },
          ],
        },
      ],
    };

    const maily = new Maily(content);
    maily.setPayloadValue('links', [
      { url: 'https://example.com/first' },
      { url: 'https://example.com/second' },
    ]);
    const result = await maily.render({ plainText: true });

    expect(result).toContain('https://example.com/first');
    expect(result).toContain('https://example.com/second');
  });

  describe('preheader', () => {
    const content = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Email content' }],
        },
      ],
    };

    it('should render preheader with string content', async () => {
      const preheaderText = 'This is a preview text';

      const maily = new Maily(content);
      const preheader = new Preheader(maily);
      const result = preheader.render(preheaderText);

      expect(result).toBe('This is a preview text');
    });

    it('should render preheader with JSONContent', async () => {
      const preheaderContent = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'JSON preview text' }],
          },
        ],
      };

      const maily = new Maily(content);
      const preheader = new Preheader(maily);
      const result = preheader.render(preheaderContent);

      expect(result).toBe('JSON preview text');
    });

    it('should render preheader with variables', async () => {
      const preheaderContent = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'Hello ' },
              {
                type: 'variable',
                attrs: {
                  id: 'name',
                  fallback: 'there',
                },
              },
              { type: 'text', text: '!' },
            ],
          },
        ],
      };

      const maily = new Maily(content);
      const preheader = new Preheader(maily);
      maily.setVariableValue('name', 'John');
      const result = preheader.render(preheaderContent);

      expect(result).toBe('Hello John!');
    });

    it('should render preheader with variable fallback', async () => {
      const preheaderContent = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'Welcome ' },
              {
                type: 'variable',
                attrs: {
                  id: 'username',
                  fallback: 'valued customer',
                },
              },
            ],
          },
        ],
      };

      const maily = new Maily(content);
      const preheader = new Preheader(maily);
      maily.setShouldReplaceVariableValues(true);
      const result = preheader.render(preheaderContent);

      expect(result).toBe('Welcome valued customer');
    });

    it('should not render preheader when preview is not set', async () => {
      const maily = new Maily(content);
      const preheader = new Preheader(maily);
      const result = preheader.render('');

      expect(result).toBe('');
    });

    it('should handle empty preheader content', async () => {
      const emptyPreheaderContent = {
        type: 'doc',
        content: [],
      };

      const maily = new Maily(content);
      const preheader = new Preheader(maily);
      const result = preheader.render(emptyPreheaderContent);

      expect(result).toBe('');
    });

    it('should handle complex nested preheader content', async () => {
      const complexPreheaderContent = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'Order #' },
              {
                type: 'variable',
                attrs: {
                  id: 'order_id',
                  fallback: '12345',
                },
              },
              { type: 'text', text: ' for ' },
              {
                type: 'variable',
                attrs: {
                  id: 'customer_name',
                  fallback: 'customer',
                },
              },
            ],
          },
        ],
      };

      const maily = new Maily(content);
      const preheader = new Preheader(maily);
      maily.setVariableValue('order_id', 'ORD-789');
      maily.setVariableValue('customer_name', 'Alice Smith');
      const result = preheader.render(complexPreheaderContent);

      expect(result).toBe('Order #ORD-789 for Alice Smith');
    });
  });

  it('should put the mobile padding reset on the cell that has the padding', async () => {
    const paragraph = {
      type: 'paragraph',
      content: [{ type: 'text', text: 'Hi' }],
    };
    const result = await render({
      type: 'doc',
      content: [
        {
          type: 'columns',
          content: [
            { type: 'column', content: [paragraph] },
            { type: 'column', content: [paragraph] },
          ],
        },
      ],
    });

    expect(
      result.match(/<td class="tab-pad" style="padding-left/g)
    ).toHaveLength(2);
  });

  it('should give the body the direction and language of the email', async () => {
    const maily = new Maily({ type: 'doc', content: [] });
    maily.setHtmlProps({ dir: 'rtl', lang: 'ar' });
    const result = await maily.render();

    expect(result).toContain('<body dir="rtl" lang="ar"');
    expect(result).toContain('<td dir="rtl" lang="ar"');
  });

  it('should not use the preview text as the email title', async () => {
    const result = await render(
      { type: 'doc', content: [] },
      { preview: 'Preview text' }
    );

    expect(result).toContain('Preview text');
    expect(result).not.toContain('<title>');
  });

  it('should not carry a theme over to later renders', async () => {
    const content = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hi' }] }],
    };
    const before = await render(content);

    const themed = await render(content, {
      theme: { colors: { paragraph: '#ff0000' } },
    });

    expect(themed).toContain('#ff0000');
    expect(await render(content)).toBe(before);
  });

  it('should merge a partial theme without changing the defaults', async () => {
    const content = {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'Hi' }] },
        { type: 'footer', content: [{ type: 'text', text: 'Bye' }] },
      ],
    };
    const before = await render(content);

    const maily = new Maily(content);
    maily.setTheme({ fontSize: { footer: { size: '20px' } } });
    maily.setTheme({
      font: { fontFamily: 'Lora', fallbackFontFamily: 'serif' },
    });
    const themed = await maily.render();

    expect(themed).toContain('font-size:20px;line-height:24px');
    expect(themed).toContain("font-family: 'Lora'");
    expect(themed).toContain('#374151');
    expect(await render(content)).toBe(before);
  });
});

describe("htmlToPlainText", () => {
  test("strips basic HTML tags", async () => {
    const result = await htmlToPlainText("<p>Hello <strong>world</strong></p>");
    expect(result).toBe("Hello world");
  });

  test("converts links to text (url) format", async () => {
    const result = await htmlToPlainText(
      '<a href="https://example.com">Click here</a>',
    );
    expect(result).toBe("Click here (https://example.com)");
  });

  test("preserves bare URL when link text matches URL", async () => {
    const result = await htmlToPlainText(
      '<a href="https://example.com">https://example.com</a>',
    );
    expect(result).toBe("https://example.com");
  });

  test("converts <br> to newlines", async () => {
    const result = await htmlToPlainText("Line 1<br>Line 2<br/>Line 3");
    expect(result).toBe("Line 1\nLine 2\nLine 3");
  });

  test("converts <hr> to separator", async () => {
    const result = await htmlToPlainText("Above<hr>Below");
    expect(result).toContain("---");
    expect(result).toContain("Above");
    expect(result).toContain("Below");
  });

  test("decodes HTML entities", async () => {
    const result = await htmlToPlainText("&amp; &lt; &gt; &quot; &#39; &nbsp; &#65;");
    expect(result).toBe("& < > \" ' A");
  });

  test("normalizes excessive whitespace", async () => {
    const result = await htmlToPlainText(
      "<p>  Too   many   spaces  </p><p></p><p></p><p></p><p>After gap</p>",
    );
    expect(result).not.toMatch(/\n{3,}/);
    expect(result).toContain("Too many spaces");
    expect(result).toContain("After gap");
  });

  test("handles empty string", async () => {
    expect(await htmlToPlainText("")).toBe("");
  });

  test("handles block-level elements as line breaks", async () => {
    const result = await htmlToPlainText("<div>Block 1</div><div>Block 2</div>");
    expect(result).toContain("Block 1");
    expect(result).toContain("Block 2");
    expect(result).toMatch(/Block 1\n+Block 2/);
  });
});