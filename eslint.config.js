// @ts-check
import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import astro from "eslint-plugin-astro";
import globals from "globals";
import tseslint from "typescript-eslint";

const singleLetter = "/^[A-Za-z_$]$/";
const singleLetterMessage =
  "Use a descriptive name. Single-letter names are only allowed for loop variables and callback parameters, such as users.map((u) => u.name).";

const sharedRestrictedSyntax = [
  {
    selector: `VariableDeclaration:not(ForStatement > .init, ForOfStatement > .left, ForInStatement > .left) > VariableDeclarator > Identifier.id[name=${singleLetter}]`,
    message: singleLetterMessage,
  },
  {
    selector: `FunctionDeclaration > Identifier.id[name=${singleLetter}]`,
    message: singleLetterMessage,
  },
  {
    selector: `:function:not(CallExpression > .arguments, NewExpression > .arguments) > Identifier.params[name=${singleLetter}]`,
    message: singleLetterMessage,
  },
  {
    selector: `ImportDeclaration:not([source.value="astro/zod"]) > :matches(ImportDefaultSpecifier, ImportSpecifier, ImportNamespaceSpecifier) > Identifier.local[name=${singleLetter}]`,
    message: singleLetterMessage,
  },
  {
    selector: `CatchClause > Identifier.param[name=${singleLetter}]`,
    message: singleLetterMessage,
  },
];

/** @type {import("eslint").Rule.RuleModule} */
const interfaceDocOnTop = {
  meta: {
    type: "suggestion",
    schema: [],
    messages: {
      between:
        "Document the interface in one JSDoc block above it (use @property for members), not between its members.",
    },
  },
  create(context) {
    return {
      /** @param {import("eslint").Rule.Node} node */
      TSInterfaceBody(node) {
        for (const comment of context.sourceCode.getCommentsInside(node)) {
          if (comment.loc) context.report({ loc: comment.loc, messageId: "between" });
        }
      },
    };
  },
};

const localPlugin = { rules: { "interface-doc-on-top": interfaceDocOnTop } };

export default defineConfig(
  {
    ignores: [
      "dist/",
      ".astro/",
      ".wrangler/",
      "node_modules/",
      "playwright-report/",
      "test-results/",
    ],
  },
  js.configs.recommended,
  tseslint.configs.strict,
  astro.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.node },
    },
    plugins: { local: localPlugin },
    rules: {
      "local/interface-doc-on-top": "error",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^\\.\\./",
              message:
                "Import through a path alias (@components/…, @layouts/…, @lib/…, @i18n, @styles/…, @scripts/…). Only same-folder imports may be relative, such as ./types.",
            },
          ],
        },
      ],
      "no-restricted-syntax": ["error", ...sharedRestrictedSyntax],
      "@typescript-eslint/no-empty-object-type": [
        "error",
        { allowInterfaces: "with-single-extends" },
      ],
    },
  },
  {
    files: ["**/*.astro"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...sharedRestrictedSyntax,
        {
          selector: "TSInterfaceDeclaration, TSTypeAliasDeclaration",
          message:
            'Declare component types in the folder\'s types.ts and import them, such as import type { SectionProps as Props } from "./types".',
        },
        {
          selector: "JSXAttribute[name.namespace.name='class'][name.name.name='list']",
          message: "Use classNames() from @lib/classNames instead of class:list.",
        },
      ],
    },
  },
);
