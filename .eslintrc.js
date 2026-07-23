module.exports = {
  extends: ['plugin:playwright/recommended'],
  plugins: ['playwright'],
  rules: {
    'playwright/missing-playwright-await': 'error',
    'playwright/no-floating-promises': 'error'
  }
};
