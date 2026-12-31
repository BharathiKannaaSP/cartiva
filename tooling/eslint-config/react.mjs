import reactHooks from 'eslint-plugin-react-hooks';

export default {
  name: 'cartiva/react',

  plugins: {
    'react-hooks': reactHooks,
  },

  rules: {
    ...reactHooks.configs.flat.recommended.rules,

    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'error',
  },
};
