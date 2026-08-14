import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import react from 'eslint-plugin-react'

export default [
  // `build/` guarda el archive y el .ipa de iOS, que llevan dentro una copia de
  // dist/. ESLint plano no lee .gitignore, así que sin esta entrada `npm run
  // lint` falla con cientos de errores en código generado en cuanto alguien
  // ejecuta `npm run ios:build`.
  { ignores: ['dist/**', 'build/**', 'android/**', 'ios/**', 'public/**', 'tmp/**', 'supabase/functions/**'] },
  {
    files: ['**/*.{js,jsx,mjs}'],
    languageOptions: {
      ecmaVersion: 'latest', sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { 'react-hooks': reactHooks, react },
    settings: { react: { version: 'detect' } },
    rules: {
      ...js.configs.recommended.rules,
      'react/jsx-uses-react': 'error',
      'react/jsx-uses-vars': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
]
