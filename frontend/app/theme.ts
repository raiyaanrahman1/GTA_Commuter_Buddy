import { createTheme, type MantineColorsTuple } from '@mantine/core';

const highwayBlue: MantineColorsTuple = [
  '#edf3fc',
  '#d7e3f7',
  '#aec6ee',
  '#82a7e5',
  '#5d8cdd',
  '#457bd8',
  '#1546a0',
  '#123c8a',
  '#0f357d',
  '#0b2963',
];

const ontarioTeal: MantineColorsTuple = [
  '#e6f7f5',
  '#ccece8',
  '#9ad9d1',
  '#63c4b8',
  '#37b2a3',
  '#1da595',
  '#0f766e',
  '#0c635c',
  '#09504a',
  '#063c37',
];

export const appTheme = createTheme({
  primaryColor: 'highwayBlue',
  primaryShade: { light: 6, dark: 5 },
  defaultRadius: 'md',
  fontFamily: 'var(--font-geist-sans), Arial, Helvetica, sans-serif',
  fontFamilyMonospace: 'var(--font-geist-mono), monospace',
  colors: {
    highwayBlue,
    ontarioTeal,
  },
});
