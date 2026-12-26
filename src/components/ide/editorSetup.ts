import type { Monaco } from '@monaco-editor/react';

/** Look and behaviour shared by the SQL and DSA editors. */

export const defineEditorTheme = (monaco: Monaco) =>
  monaco.editor.defineTheme('squidql', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: '4A8BF7' },
      { token: 'string', foreground: 'F3BE43' },
      { token: 'number', foreground: '31D25E' },
      { token: 'comment', foreground: '898989', fontStyle: 'italic' },
      { token: 'operator', foreground: 'C1C4CC' },
      { token: 'identifier', foreground: 'FFFFFF' },
    ],
    colors: {
      'editor.background': '#181818',
      'editor.foreground': '#FFFFFF',
      'editorCursor.foreground': '#FFFFFF',
      'editor.lineHighlightBackground': '#1C1C1C',
      'editorLineNumber.foreground': '#6F6F6F',
      'editorLineNumber.activeForeground': '#C1C4CC',
      'editor.selectionBackground': '#4A8BF74D',
      'editorGutter.background': '#181818',
    },
  });

export const remeasureEditorFont = (_editor: unknown, monaco: Monaco) => {
  // Monaco caches character widths on mount. If the web font arrives later, the
  // cursor drifts away from the text, so load the font and then re-measure.
  Promise.all([
    document.fonts.load('400 13px "JetBrains Mono"'),
    document.fonts.load('700 13px "JetBrains Mono"'),
  ])
    .catch((err) => console.warn('Editor font failed to load', err))
    .finally(() => monaco.editor.remeasureFonts());
};

export const EDITOR_OPTIONS = {
  fontFamily: 'JetBrains Mono, monospace',
  fontSize: 13,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  lineNumbers: 'on',
  automaticLayout: true,
  tabSize: 2,
  padding: { top: 10, bottom: 10 },
  wordWrap: 'on',
} as const;
