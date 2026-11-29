export default {
  '*': 'pnpm exec prettier --write --ignore-unknown',
  '{skills/**,.claude-plugin/**}': () => 'pnpm verify',
  'scripts/**': () => ['pnpm verify', 'pnpm test'],
  '{.prettierrc,.gitattributes,.nvmrc,pnpm-workspace.yaml,.husky/**,.prettierignore,.gitmodules,scripts/format/**}':
    () => 'pnpm format:check',
};
