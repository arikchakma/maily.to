import type { DivNode } from '@maily-to/shared';
import { is } from '@maily-to/shared';

import { getNodeStyle } from '../lib/styles';
import type { NodeRenderer } from '../node';

function isEmptyBox(node: DivNode) {
  const [only] = node.content;

  return (
    node.content.length === 1 &&
    is.paragraph(only) &&
    !(only.content?.length ?? 0)
  );
}

export const div: NodeRenderer = (node, ctx) => {
  if (!is.div(node)) {
    return null;
  }

  return (
    <div style={getNodeStyle(node.attrs?.style)}>
      {isEmptyBox(node) ? null : ctx.children(node)}
    </div>
  );
};
