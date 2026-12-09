import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Layer rules from docs/architecture.md → "Capas y dependencias".
// Each layer lists the layers it must NOT import; anything the table does not
// allow is forbidden. Layers are matched as folders reached by going up with
// `../`, so a local file that happens to share a layer's name is not caught.
const FEATURES = ['vehicles', 'history', 'notifications']

const layerPattern = (layer, message) => ({
  regex: `^(\\.\\./)+${layer}(/|$)`,
  message,
})

const forbidLayers = (layers, from) =>
  layers.map((layer) =>
    layerPattern(
      layer,
      `${from}/ cannot import from ${layer}/ (docs/architecture.md → Capas y dependencias).`,
    ),
  )

const REACT_PATHS = ['react', 'react-dom'].map((name) => ({
  name,
  message: 'This layer is plain TypeScript and cannot import React.',
}))

const REACT_PATTERNS = [
  {
    regex: '^react(-dom)?/',
    message: 'This layer is plain TypeScript and cannot import React.',
  },
]

const restrictImports = (files, { patterns, paths = [] }, ignores = []) => ({
  files,
  ignores,
  rules: {
    '@typescript-eslint/no-restricted-imports': ['error', { paths, patterns }],
  },
})

// A feature may only import another feature through its index.ts.
const otherFeatureInternals = (feature) => {
  const others = FEATURES.filter((name) => name !== feature).join('|')
  return {
    regex: `^(\\.\\./)+(features/)?(${others})/(?!index(\\.tsx?)?$).+`,
    message: `Import other features only from their index.ts, not from internal files.`,
  }
}

const DOMAIN_FORBIDDEN = ['app', 'storage', 'state', 'features', 'shared']

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // CLAUDE.md → TypeScript: no `any` and no non-null assertions (`!`).
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
    },
  },
  {
    // The domain and storage layers are the app's public contracts:
    // CLAUDE.md requires explicit return types on their exported functions.
    files: ['src/domain/**/*.ts', 'src/storage/**/*.ts'],
    rules: {
      '@typescript-eslint/explicit-module-boundary-types': 'error',
    },
  },
  restrictImports(['src/app/**/*.{ts,tsx}'], {
    patterns: forbidLayers(['data', 'domain', 'storage'], 'app'),
  }),
  ...FEATURES.map((feature) =>
    restrictImports([`src/features/${feature}/**/*.{ts,tsx}`], {
      patterns: [
        ...forbidLayers(['app', 'data', 'storage'], 'features'),
        otherFeatureInternals(feature),
      ],
    }),
  ),
  restrictImports(['src/state/**/*.{ts,tsx}'], {
    patterns: forbidLayers(['app', 'data', 'features', 'shared'], 'state'),
  }),
  restrictImports(['src/storage/**/*.ts'], {
    paths: REACT_PATHS,
    patterns: [
      ...forbidLayers(['app', 'data', 'state', 'features', 'shared'], 'storage'),
      ...REACT_PATTERNS,
    ],
  }),
  restrictImports(['src/shared/**/*.{ts,tsx}'], {
    patterns: [
      ...forbidLayers(['app', 'data', 'storage', 'state', 'features'], 'shared'),
      {
        ...layerPattern('domain', 'shared/ can only import types from domain/.'),
        allowTypeImports: true,
      },
    ],
  }),
  // Only domain/catalog.ts may import the catalog JSON from data/.
  restrictImports(
    ['src/domain/**/*.ts'],
    {
      paths: REACT_PATHS,
      patterns: [
        ...forbidLayers(DOMAIN_FORBIDDEN, 'domain'),
        layerPattern(
          'data',
          'Only domain/catalog.ts can import from data/ (docs/architecture.md).',
        ),
        ...REACT_PATTERNS,
      ],
    },
    ['src/domain/catalog.ts'],
  ),
  restrictImports(['src/domain/catalog.ts'], {
    paths: REACT_PATHS,
    patterns: [...forbidLayers(DOMAIN_FORBIDDEN, 'domain'), ...REACT_PATTERNS],
  }),
])
