import type { SiteLanguage } from "@repo/site-languages";
import { EarthGlobeIcon } from "@sanity/icons/EarthGlobe";
import type { ComponentType } from "react";
import type { SanityClient, SortOrderingItem } from "sanity";
import type {
  ListItemBuilder,
  StructureBuilder,
  StructureResolverContext,
} from "sanity/structure";

import { languageTemplateId } from "../languageTemplates";
import { structureLanguagesFromClient } from "../sync/supportedLanguages";

const API_VERSION = "2024-01-01";

export type LanguageFolderOptions = {
  /** A translatable schema type (`languageField`). */
  type: string;
  title: string;
  icon: ComponentType;
  /** The folder's structure id. Defaults to `type`. */
  id?: string;
  /**
   * One document per language (`home`, `work`, the settings): each language
   * opens its document. Without it each language lists its documents.
   */
  singleton?: boolean;
  /** How the lists sort, e.g. pages by title, projects newest first. */
  ordering?: readonly SortOrderingItem[];
};

/**
 * A translatable type as a folder per language (AGENTS.md → "Studio forms and structure"):
 * the site's languages, the default one first (`structureLanguagesFromClient`), then
 * "All languages" with every document of the type, so a document in a language that was removed
 * from `siteLanguageSettings` stays reachable.
 *
 * - **Collections** (`page`, `project`, …): each language lists its documents and creates new ones
 *   in that language (`languageTemplateId`). "All languages" creates in the default language and
 *   carries the type's count: Sanity counts only a list of the whole type.
 * - **Singletons** (`singleton: true`): each language opens its document, looked up when it
 *   opens: the oldest published one, else a draft, else a new document with the id
 *   `<type>-<language>` in that language. "All languages" creates nothing.
 *
 * Structure opens a document from elsewhere (search, a reference, a new document) in the first
 * list that can hold it, searching breadth first. The language lists never claim one, since the
 * intent doesn't say the document's language: a page opens under "All languages", a singleton
 * under its language (its pane has the document's id).
 */
export function languageFolderItem(
  S: StructureBuilder,
  context: StructureResolverContext,
  options: LanguageFolderOptions,
): ListItemBuilder {
  const { title, icon, id = options.type, singleton = false } = options;
  const client = () => context.getClient({ apiVersion: API_VERSION });
  return S.listItem()
    .title(title)
    .icon(icon)
    .id(id)
    .child(async () => {
      const languages = await structureLanguagesFromClient(client());
      return S.list()
        .id(`${id}-languages`)
        .title(title)
        .items([
          ...languages.map((language) =>
            singleton
              ? singletonLanguageItem(S, client, options, language)
              : collectionLanguageItem(S, options, language),
          ),
          S.divider(),
          allLanguagesItem(S, options, !singleton),
        ]);
    });
}

function collectionLanguageItem(
  S: StructureBuilder,
  { type, title, icon, id = type, ordering }: LanguageFolderOptions,
  language: SiteLanguage,
) {
  const list = typeList(S, type, ordering)
    .id(`${id}-${language.id}`)
    .title(`${title} · ${language.title}`)
    .filter("_type == $type && language == $language")
    .params({ type, language: language.id })
    .canHandleIntent(() => false)
    .initialValueTemplates([
      S.initialValueTemplateItem(languageTemplateId(type), {
        language: language.id,
      }),
    ]);
  return S.listItem()
    .title(language.title)
    .icon(icon)
    .id(language.id)
    .child(list);
}

/** Looks the document up when the language opens, so one created meanwhile (a translation) is found. */
function singletonLanguageItem(
  S: StructureBuilder,
  client: () => SanityClient,
  { type, title, icon }: LanguageFolderOptions,
  language: SiteLanguage,
) {
  return S.listItem()
    .title(language.title)
    .icon(icon)
    .id(language.id)
    .child(async () => {
      const existing = await documentIdInLanguage(client(), type, language.id);
      const document = S.document()
        .schemaType(type)
        .documentId(existing ?? `${type}-${language.id}`)
        .title(`${title} · ${language.title}`);
      return existing
        ? document
        : document.initialValueTemplate(languageTemplateId(type), {
            language: language.id,
          });
    });
}

function allLanguagesItem(
  S: StructureBuilder,
  { type, title, id = type, ordering }: LanguageFolderOptions,
  collection: boolean,
) {
  /* One item per template: Sanity serializes an item's id as its template id, so a template
   * can't be offered once per language here. The type's own template starts in the default
   * language (`languageField`). */
  const list = typeList(S, type, ordering)
    .id(`${id}-all`)
    .title(`${title} · All languages`)
    .initialValueTemplates(
      collection ? [S.initialValueTemplateItem(type)] : [],
    );
  /* An underscore never occurs in a language id (`siteLanguageSettings`), so no language entry
   * shares this id. */
  const item = S.listItem()
    .title("All languages")
    .icon(EarthGlobeIcon)
    .id("all_languages")
    .child(list);
  return collection ? item.schemaType(type).showCount() : item;
}

/**
 * A type's document list, sorted. Set `initialValueTemplates` last on it: every later builder call
 * clones the list, and a clone infers the type's default templates again (Sanity 6.25).
 */
function typeList(
  S: StructureBuilder,
  type: string,
  ordering: readonly SortOrderingItem[] | undefined,
) {
  const list = S.documentTypeList(type);
  return ordering ? list.defaultOrdering([...ordering]) : list;
}

/**
 * A singleton type's document in `language`: the oldest published one, else the oldest
 * draft-only one (its id without `drafts.`). A published id may hold dots (`home.en`), so only
 * the `drafts.` and `versions.` prefixes mark the others. A second document in a language
 * (`onePerLanguage` blocks its publish) shows only under "All languages".
 */
async function documentIdInLanguage(
  client: SanityClient,
  type: string,
  language: string,
): Promise<string | undefined> {
  const ids = await client.fetch<string[]>(
    `*[_type == $type && language == $language] | order(_createdAt asc)._id`,
    { type, language },
    { perspective: "raw" },
  );
  const published = ids.find(
    (documentId) =>
      !documentId.startsWith("drafts.") && !documentId.startsWith("versions."),
  );
  const draft = ids.find((documentId) => documentId.startsWith("drafts."));
  return published ?? draft?.slice("drafts.".length);
}
