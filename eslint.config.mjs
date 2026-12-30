import anyConfig from 'eslint-config-any';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  ...anyConfig.node(),
  ...anyConfig.browser({
    files: ['public/scripts/**/*.js'],
  }),
  {
    files: ['public/scripts/**/*.js'],
    languageOptions: {
      globals: {
        SwaggerUIBundle: 'readonly',
        SwaggerUIStandalonePreset: 'readonly',
      },
    },
  },
]);
