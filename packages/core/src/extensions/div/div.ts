import { DATA_NODE_TYPE_KEY, MAILY_NODE_TYPES } from '@maily-to/shared';
import { mergeAttributes, Node } from '@tiptap/core';

import { exitOnTripleEnter } from '~/utils/exit-on-triple-enter';

export const DivExtension = Node.create({
  name: MAILY_NODE_TYPES.DIV,
  group: 'block',
  content: 'block+',
  defining: true,
  isolating: true,

  addKeyboardShortcuts() {
    return {
      Enter: ({ editor }) => exitOnTripleEnter({ editor, nodeName: this.name }),
      Backspace: ({ editor }) => {
        const { $from, empty } = editor.state.selection;
        if (!empty || $from.parentOffset !== 0) {
          return false;
        }

        for (let depth = $from.depth; depth > 0; depth -= 1) {
          const node = $from.node(depth);
          if (node.type.name !== this.name) {
            continue;
          }
          const only = node.childCount === 1 ? node.firstChild : null;
          if (!(only?.isTextblock && only.content.size === 0)) {
            return false;
          }

          return editor.commands.deleteRange({
            from: $from.before(depth),
            to: $from.after(depth),
          });
        }

        return false;
      },
    };
  },

  parseHTML() {
    return [
      { tag: `div[${DATA_NODE_TYPE_KEY}="${MAILY_NODE_TYPES.DIV}"]` },
      {
        tag: `div:not([${DATA_NODE_TYPE_KEY}])`,
        priority: 40,
        getAttrs: (element) => (element.getAttribute('style') ? null : false),
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(
        { [DATA_NODE_TYPE_KEY]: MAILY_NODE_TYPES.DIV },
        HTMLAttributes
      ),
      0,
    ];
  },
});
