module.exports = {
	root: true,
	env: {
		browser: true,
		es6: true,
	},
	parserOptions: {
		ecmaVersion: 2022,
		sourceType: 'module',
	},
	extends: [
		'plugin:@wordpress/eslint-plugin/recommended-with-formatting',
	],
	rules: {
		'one-var': 'off',
		'no-console': 'off',
		'import/no-unresolved': 'off',
	},
	globals: {
		signupFormAjax: 'readonly',
	},
};
