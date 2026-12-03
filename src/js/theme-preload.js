const savedTheme = localStorage.getItem('dest-theme');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
const theme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : systemTheme;
const savedFontSize = localStorage.getItem('dest-font-size');
const fontSizes = { sm: '14px', md: '16px', lg: '18px' };

document.documentElement.setAttribute('data-theme', theme);
const fontSize = Object.hasOwn(fontSizes, savedFontSize) ? savedFontSize : 'md';
document.documentElement.setAttribute('data-font-size', fontSize);
