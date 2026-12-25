import type { AnyMailyNode } from '@maily-to/shared';
import { is } from '@maily-to/shared';
import type { JSONContent } from '@tiptap/core';

/**
 * Extracts all valid URLs from the links, buttons, link cards, and linked
 * images in a Maily document.
 * Returns a deduplicated Set of href strings.
 */
export function links(json: JSONContent): Set<string> {
  const links = new Set<string>();
  if (!is.node(json)) {
    return links;
  }

  function visitor(node: AnyMailyNode) {
    if (is.button(node) && isValidUrl(node.attrs?.url)) {
      links.add(node.attrs.url);
    }

    if (is.linkCard(node) && isValidUrl(node.attrs?.link)) {
      links.add(node.attrs.link);
    }

    if (
      (is.image(node) || is.inlineImage(node)) &&
      isValidUrl(node.attrs?.externalLink)
    ) {
      links.add(node.attrs.externalLink);
    }

    if (is.marked(node)) {
      for (const mark of node.marks) {
        if (!is.link(mark)) {
          continue;
        }

        const href = mark.attrs.href;
        if (!isValidUrl(href)) {
          continue;
        }

        links.add(href);
      }
    }

    if (is.parent(node)) {
      node.content.forEach(visitor);
    }
  }

  visitor(json);
  return links;
}

function isValidUrl(value: string | null | undefined): value is string {
  if (!value) {
    return false;
  }

  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

const UNSAFE_SCHEME = /^(?:data|javascript|vbscript):/i;

export function getSafeHref(url: string | null | undefined) {
  if (!url) {
    return url ?? undefined;
  }

  return UNSAFE_SCHEME.test(url.replace(/\s/g, '')) ? undefined : url;
}
