import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.node },
    },
    plugins: {
      '@stylistic': stylistic,
    },
    rules: {
      curly: [ 'error', 'all' ],
      'no-var': 'error',
      'prefer-const': 'error',
      // Spaces inside arrays and objects: [ 'foo', 'bar' ] and { foo: 'bar' }. None inside
      // parentheses: fn(a, b). Empty ones have no space: [] and {}.
      '@stylistic/list-style': [
        'error',
        {
          empty: 'never',
          singleLine: { spacing: 'never' },
          overrides: {
            '[]': { singleLine: { spacing: 'always' } },
            '{}': { singleLine: { spacing: 'always' } },
          },
        },
      ],
    },
  },
];
