# Schemas

Schema types are defined with `defineType` from `sanity` and grouped in folders by role: **`documents/`**, **`singletons/`**, **`settings/`**, **`objects/`** (editors, modules, SEO, links), etc. Only types listed in **`index.ts`** are part of the Studio schema.

## 1. Create the type

- **Document** — `type: "document"`, unique `_id` per document (e.g. `schemas/documents/page.ts`).
- **Singleton** — still `type: "document"`. A global singleton has a fixed id: it is registered with the Studio's singletons API (`SINGLETON_DEFINITIONS` in `config/singletons.ts`), and structure opens it with `S.listItem().singleton("siteLanguageSettings")`. A per-language singleton such as `home` (`schemas/singletons/home.ts`) has one document per language; list it with `S.documentTypeList` and add it to `SINGLETON_PREVIEW_ROLE` in `config/singletons.ts` for its Web Preview role and to keep it out of the Create menus.
- **Object** — `type: "object"` for nested blocks, modules, SEO objects, links (`schemas/objects/...`).
- **Root-level types** that are not documents (e.g. shared defs) follow the same `defineType` pattern.

Use a stable **`name`** (the type string) — it is referenced everywhere below.

## 2. Register in `schemas/index.ts`

Export your type from its file and add it to the **`schemaTypes`** array:

```ts
import { myPage } from "./documents/myPage";

export const schemaTypes = [
  // …existing types
  myPage,
];
```

Order can matter for UI in rare cases; keep related types together. Anything omitted here is **invisible** to Studio and APIs.

After schema changes, regenerate and commit the extracted schema and the web query types that follow from it:

```bash
pnpm generate
git add studio/schema.json web/sanity/sanity.types.gen.ts
```

CI fails if `pnpm generate` produces a diff. The web app has no hand-written Sanity types: `web/sanity/types.ts` derives them from the generated file.

## 3. Desk structure (not automatic)

The sidebar does **not** read `schemaTypes`. Add an entry under **`config/structure/`**:

- New file `config/structure/items/myPage.ts` that exports e.g. `myPageStructureItem(S)` using `S.documentTypeList("myPage")` (a per-language singleton too) or `S.listItem().singleton("myPage")` for a global singleton.
- Import that item in **`config/structure/index.ts`** and add it to the `.items([...])` array (or under Settings).

See **`config/structure/README.md`** for patterns.

## 4. Presentation / Web Preview (when relevant)

If the type is **routable** in the Next.js app:

- Add the type name to **`PAGE_REFERENCES`** in `schemas/constants/references.ts` if it should appear in internal links and content-ref lists (`LINK_REFERENCES` includes it).
- Extend **`SLUG_BASED_DOCUMENT_TYPES`** in `config/presentation/conventions.ts` if the URL is `/:slug` from `slug.current`, or **`PREFIXED_SLUG_DOCUMENT_TYPES`** if it sits under `PROJECT_URL_PREFIX` (`/work/:slug`).
- Update **`config/presentation/resolve.ts`** (`presentationMainDocuments`) if you need a route other than `/` or `/:slug`.
- Adjust **`config/presentation/locationsResolver.ts`** (`locationsFor`) for custom paths or error pages.

A singleton gets its Web Preview from its role in **`SINGLETON_PREVIEW_ROLE`** (`config/singletons.ts`): `root` opens `/`, `none` offers no link (global settings), `custom` is handled in `locationsResolver.ts`. `conventions.ts` derives `SITE_ROOT_DOCUMENT_TYPES` and `DOCUMENT_TYPES_WITHOUT_WEB_PREVIEW` from it.

## 5. Multi-language fields

This branch translates whole documents (`@sanity/document-internationalization`): one document per language, and content fields stay plain (`string`, `richText`, `richTextMedia`). To make a document type translatable:

1. Add `languageField` (`schemas/fields/languageField.ts`: hidden, read-only, starts in the default language) to `fields`. The plugin sets it; never edit it by hand. **`TRANSLATABLE_SCHEMA_TYPES`** in **`sanity.config.ts`** picks the type up from the field. A per-language singleton also takes `validation: onePerLanguage` (`utils/onePerLanguage.ts`).
2. Filter its web queries with `language == $locale` (see `web/sanity/queries/README.md`).

The language list comes from **`siteLanguageSettings`** at runtime (`config/sync/supportedLanguages.ts`); see **`utils/README.md`**.

## 6. Slugs

For any field that maps to a URL segment, set a validator from `utils/validateSlug.ts` as the slug field’s **`validation`**: **`validatePageSlug`** for a type served at the site root (`/:slug`, as in `schemas/documents/page.ts`) — it also rejects the web's own routes and the language ids — or **`validateSlug`** for one under a prefix (`/work/:slug`, as in `schemas/documents/project.ts`).

Give the slug a **Generate** button with `options.source: "title"`. On this branch each language variant is its own document with a plain-string `title`, so `source` points at it directly (`main` needs a helper for its localized titles).

## 7. Shared media objects (`media.*`)

Reusable **`type: "object"`** types for image and Mux video live under **`objects/media/`**:

- **`media.image`** — image (hotspot) and optional caption.
- **`media.video`** — **`mux.video`**, optional poster image, player settings (autoplay, controls), optional caption.
- **`media.videoLoop`** — silent background loop: **`mux.video`**, optional poster image, **`allowUnmute`**, optional caption.

They are composed by **`module.media`** and can be embedded elsewhere without duplicating field definitions.

Fields that take an image upload (the `media.image` image, both video posters, the SEO / OG images and the favicon) show **`IMAGE_COLOR_PROFILE_HINT`** from `schemas/constants/media.ts` as their description. Reuse it on new image fields.

## 8. Content modules (`module.*`)

Modules are **`type: "object"`** schema types whose name follows **`module.<something>`** (e.g. `module.media`, `module.text`). They are used in two places:

1. **On documents** — as items in the **`modules`** array field, defined by **`fields/modulesArrayField.ts`** (`moduleTypes` + `modulesArrayField({ group })` on `page`, `home` and `work`). Every module editors add on its own; a module that only lives inline can stay out. A module needs one of the two places: inside another module alone (`module.media` in a carousel's slides) it has no type of its own.
2. **Inside Portable Text** — as block types in **`objects/editors/richTextMedia.ts`** (alongside `block`), so editors can insert them in rich text bodies (`richTextMedia` fields). **Opt-in**: only modules that belong inside text (today `module.media` and `module.carousel`).

### Adding a new module

`pnpm gen:module <PascalName>` (`--inline` for a rich-text module) creates the files and wires every point, or writes nothing if an anchor is missing. By hand, follow the wiring checklist in [`AGENTS.md`](../../AGENTS.md) → "The module pattern". Three Studio details the checklist leaves out:

- The file `objects/modules/module<Name>.ts` exports `module<Name>` (`defineType`) with `name: "module.<id>"`. `pnpm check:wiring` finds a module only when file, export and name match.
- A module needs no Desk structure item: it is an object, not a document.
- Its first field is **`moduleHiddenField()`** (see below); `gen:module` writes it.

### Hide switch (`moduleHiddenField`)

Every module starts with **`moduleHiddenField()`** (`fields/moduleHiddenField.ts`): **`hidden`**, "Hide module?". While it is on, the site skips the module (`modulesQuery` selects `modules[hidden != true]`) and none of its rules run, so a half-finished module can be published; its preview subtitle starts with "Hidden". Both come from **`withHiddenModules()`** (`utils/hiddenModules.ts`), which `sanity.config.ts` runs over every type, the plugins' included: a rule or a preview needs nothing of its own. Only rules that are set are wrapped, since a field's `validation` replaces its named type's. The field hides outside the page stack (inline in rich text, a carousel slide).

### Inline is a choice per module

**`moduleTypes`** lists the page-stack modules (today all four); `richTextMedia` lists only the inline ones. A block-level module like `module.contentRefs` makes no sense inside a paragraph, which is why the two lists differ by design. What must not differ are the three inline places — a type in the editor's `of` without its query branch and component handler can be inserted but renders nothing.

### Module overview

| Module               | Role                                                                                                                                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `module.media`       | Image, Mux video, or silent loop via nested **`imageContent`** (`media.image`) / **`videoContent`** (`media.video`) / **`videoLoopContent`** (`media.videoLoop`) depending on `type` (`image` / `video` / `loop`).                   |
| `module.carousel`    | Optional heading; **`slides`** (array of `module.media`, at least one). Behavior fieldset: **`loop`**, **`showThumbnails`**, **`showNavDots`**, **`multipleSlides`**, **`autoplay`** + **`autoplayDelayMs`**.                        |
| `module.contentRefs` | Optional heading; **`sourceScope`** (`all` / `pages` / `projects`); **`showProjectFilters`** (projects only); **`selection`** (`all` / `selected`). Projects support **`projectCategory`** filters + sort (A–Z / newest) on the web. |
| `module.text`        | Heading + rich text body.                                                                                                                                                                                                            |

### Internal page references

`module.contentRefs` uses **`PAGE_REFERENCES`** and **`PROJECT_REFERENCES`** in **`schemas/constants/references.ts`** (`contentRefReferenceFilter`). Internal **`link`**s use **`LINK_REFERENCES`**: those two plus the **`work`** singleton. Every picker (links, content refs, project categories) is wrapped in **`sameLanguageReferenceFilter`**, so it only offers documents in the edited document's `language`. Routable types: **`page`**, **`project`** (slug), **`home`** and **`work`** (per-language singletons). See section 4 for Presentation paths (`/work`, `/work/{slug}`, prefixed with `/{language}` for non-default languages).

Reference pickers list their suggestions newest first: spread **`NEWEST_FIRST_SUGGESTIONS`** (same file) into the field’s `options`, next to any `filter`. Do the same on new reference fields.

## 9. Mux / media

Video fields use types provided by **`sanity-plugin-mux-input`** (e.g. `mux.video`). The plugin is already registered in **`sanity.config.ts`**; your object schema only references the field `type`. **`module.media`** and **`media.video`** use **`mux.video`** for all video.

The encoding ceiling per field, the plugin default and the playback ceiling: [`AGENTS.md`](../../AGENTS.md) → "Mux video resolution".

## 10. Initial value templates (optional)

If you need “New document” templates with presets, add them through `schema.templates` in `sanity.config.ts` (`(prev) => [...prev, …]`). Singletons are kept out of every create menu — the global “Create” menu and the “Create new” button of reference inputs. The global ones by the Studio's singletons API (`document.singletons`, `SINGLETON_DEFINITIONS` in `config/singletons.ts`), which generates each one's template itself (id = the singleton id); a template that reuses a singleton id fails config validation. The per-language ones by `document.newDocumentOptions` (`isSingletonTemplate`), which keeps their templates for structure items only and knows the default template ids (= schema type) only. Either way, don't add templates for a singleton type.

## Checklist

A new document type: [`AGENTS.md`](../../AGENTS.md) → Cookbook → "Add a document type (page-like)". A new module: `pnpm gen:module <Name>` (section 8).
