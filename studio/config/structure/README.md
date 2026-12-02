# Desk structure

The **Structure API** controls the left-hand navigation in Sanity Studio. The root resolver is **`index.ts`**: it returns a `StructureResolver` that builds a list titled “Content”, nests **Work** (landing, projects, project categories) and **Settings** in their own groups.

## How items are wired

- **`index.ts`** imports small factories from `items/*` and passes the `StructureBuilder` (`S`) into each. Each factory returns a `ListItem` (or similar) configured with title, icon, id, and **child** (what opens when you click).
- **Global singletons** (one document, fixed id) are registered in `document.singletons` (`SINGLETON_DEFINITIONS` in `config/singletons.ts`) and use:
  - `S.listItem().singleton("siteLanguageSettings")` — the list item opens the document by its fixed id; `.title()`, `.icon()` and `.id()` override the defaults from the schema type.
- **Translatable types** — collections like `page` **and** the per-language "singletons" (`home`, `work`, `siteSettings`, `siteNav`, `errorSettings`, `siteCookieBanner`) — have one document per language, so they use **`languageFolderItem`** (`languageFolder.ts`):
  - `languageFolderItem(S, context, { type: "page", title: "Pages", icon, ordering })` — one list per language (the default language first), each creating new documents in its language, then "All languages" with the type's count.
  - `languageFolderItem(S, context, { type: "home", title: "Home", icon, singleton: true })` — each language opens its document, or a new one with the id `<type>-<language>`.
  - The language lists never claim a document opened from elsewhere (search, a reference, a Create button): Structure would hand every page to the first language. Those open under "All languages"; a singleton opens under its language. AGENTS.md → "Studio forms and structure".

Icons come from `@sanity/icons`. Keep `.id()` values stable if you deep-link or use structure plugins that key off them.

## Adding a new sidebar entry

1. Create **`items/<feature>.ts`** exporting a function `function myStructureItem(S: StructureBuilder, context: StructureResolverContext) { … }` (a translatable type returns `languageFolderItem(…)`).
2. Import it in **`index.ts`** and append it to the `.items([...])` array (or nest it under Settings).
3. Ensure the **schema type name** in `schemaType("…")` matches a type registered in **`schemas/index.ts`**.

## Settings group

The “Settings” list is a nested `S.list()` with its own `items` array. Add new settings singletons there when they are site-wide configuration rather than primary content.

## Relationship to schemas

Structure only **references** schema type names; it does not import schema definitions. If you add a type to `schemaTypes` but never add a structure item, editors may still open the document via search or direct URL, but it will not appear in your curated sidebar until you add it.
