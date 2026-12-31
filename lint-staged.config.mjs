export default {
  '*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}': [
    'eslint --fix --max-warnings=0 --no-warn-ignored',
    'prettier --write',
  ],

  '*.{json,jsonc,yaml,yml,css,scss,less,html,md,mdx,graphql,gql}': ['prettier --write'],
};
