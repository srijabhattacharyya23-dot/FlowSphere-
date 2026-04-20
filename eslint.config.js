import js from '@eslint/js';

export default [
    js.configs.recommended,
    {
        rules: {
            "no-unused-vars": "warn",
            "no-undef": "warn"
        },
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "module",
            globals: {
                document: "readonly",
                window: "readonly",
                setTimeout: "readonly",
                setInterval: "readonly",
                CustomEvent: "readonly",
                Math: "readonly",
                console: "readonly",
                alert: "readonly"
            }
        }
    }
];
