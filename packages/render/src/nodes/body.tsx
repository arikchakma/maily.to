import { is } from '@maily-to/shared';
import { Body } from 'react-email';

import { getPreviewSlot, getTrackingPixelSlot } from '../lib/slots';
import { getNodeStyle } from '../lib/styles';
import type { NodeRenderer } from '../node';

export const body: NodeRenderer = (node, ctx) => {
  if (!is.body(node)) {
    return null;
  }

  const { parent } = ctx;
  const isShell = is.node(parent) && is.doc(parent);
  const { dir, lang } = ctx.config.htmlProps;

  return (
    <Body
      dir={(isShell ? parent.attrs?.dir : null) ?? dir}
      lang={lang}
      style={{ margin: 0, ...getNodeStyle(node.attrs?.style) }}
    >
      {isShell ? getPreviewSlot(ctx) : null}
      {ctx.children(node)}
      {isShell ? getTrackingPixelSlot(ctx) : null}
    </Body>
  );
};
