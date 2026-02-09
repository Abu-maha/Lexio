import { Mark, mergeAttributes } from '@tiptap/core';

export interface SuggestionData {
  id: string;
  type: string;
  original: string;
  replacement: string;
  explanation: string;
  severity: 'error' | 'warning' | 'info';
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    suggestion: {
      setSuggestion: (attrs: SuggestionData) => ReturnType;
      unsetAllSuggestions: () => ReturnType;
    };
  }
}

export const SuggestionMark = Mark.create({
  name: 'suggestion',

  addAttributes() {
    return {
      id: {
        default: '',
      },
      type: {
        default: 'grammar',
      },
      original: {
        default: '',
      },
      replacement: {
        default: '',
      },
      explanation: {
        default: '',
      },
      severity: {
        default: 'info',
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-suggestion-id]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const severityStyles: Record<string, string> = {
      error: 'bg-red-500/20 border-b-2 border-red-500',
      warning: 'bg-yellow-500/20 border-b-2 border-yellow-500',
      info: 'bg-blue-500/20 border-b-2 border-blue-500',
    };

    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        'data-suggestion-id': HTMLAttributes.id,
        'data-suggestion-type': HTMLAttributes.type,
        'data-suggestion-original': HTMLAttributes.original,
        'data-suggestion-replacement': HTMLAttributes.replacement,
        'data-suggestion-explanation': HTMLAttributes.explanation,
        'data-suggestion-severity': HTMLAttributes.severity,
        class: `suggestion-mark cursor-pointer transition-all rounded px-0.5 ${
          severityStyles[HTMLAttributes.severity || 'info']
        }`,
      }),
      0,
    ];
  },

  addCommands() {
    return {
      setSuggestion:
        (attrs) =>
        ({ commands }) => {
          return commands.setMark(this.name, attrs);
        },
      unsetAllSuggestions:
        () =>
        ({ commands }) => {
          return commands.unsetMark(this.name);
        },
    };
  },
});
