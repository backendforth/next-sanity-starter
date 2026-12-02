import type { Template } from "sanity";

const SUFFIX = "-in-language";

/**
 * The template that creates a `type` document in the language its `language` parameter names.
 * `@sanity/document-internationalization` adds per-language templates only for a fixed language
 * list; ours loads from `siteLanguageSettings` (`sync/supportedLanguages.ts`), so the Studio
 * registers these itself (`studio/sanity.config.ts`). The language folders of the structure create
 * documents with them (`structure/languageFolder.ts`).
 */
export function languageTemplateId(type: string): string {
  return `${type}${SUFFIX}`;
}

/** Offered only in the structure's language folders, never in a Create menu (`studio/sanity.config.ts`). */
export function isLanguageTemplate(templateId: string): boolean {
  return templateId.endsWith(SUFFIX);
}

/** One language template for each translatable type. */
export function languageTemplates(
  types: readonly string[],
  titleOf: (type: string) => string,
): Template[] {
  return types.map((type) => ({
    id: languageTemplateId(type),
    title: `${titleOf(type)} in a language`,
    schemaType: type,
    parameters: [{ name: "language", title: "Language", type: "string" }],
    value: ({ language }: { language?: string }) =>
      language ? { language } : {},
  }));
}
