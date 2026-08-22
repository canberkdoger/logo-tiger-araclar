import nextVitals from 'eslint-config-next/core-web-vitals';

/** ESLint 9 flat config - Next.js onerilen kurallar */
const config = [
  ...nextVitals,
  {
    ignores: ['.next/**', 'node_modules/**', 'src/data/tables-bundle.json'],
  },
];

export default config;
