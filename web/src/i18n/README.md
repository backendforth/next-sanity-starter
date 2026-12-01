# `src/i18n` — routing and locale config

This folder wires **URL language** to **`[locale]` routes** and shared helpers. Content is translated per document on this branch: each translated Sanity document has a `language` field, and queries select the one for the route with `language == $locale` (see [`sanity/README.md`](../../sanity/README.md)). Fields arrive in that language, so components render them directly.

## Canonical vs fallback

| Source                                                                                                                                    | When it applies                                                                                                                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sanity `siteLanguageSettings`**                                                                                                         | Normal operation — `availableLanguages` (ids = URL segments and document `language` values; order = language switcher order), `defaultLanguageId` (the language of unprefixed URLs, and of documents created outside the translation menu). |
| **Schema `initialValue`** ([`studio/schemas/settings/siteLanguageSettings.ts`](../../../studio/schemas/settings/siteLanguageSettings.ts)) | When an editor **creates** the singleton the first time — pre-fills e.g. `en` + `de` with default `en`. They can change or remove languages before publish (validation still requires ≥1 language and a valid default).                     |
| **Code fallbacks**                                                                                                                        | Only when the document is **missing**, **unpublished** in a way that yields empty/invalid data, or **broken** (e.g. default id not in list).                                                                                                |

The projection, the row rules (only the id is required; a repeated id keeps its first row) and the fallback — **minimal `en` only** — live once in [`@repo/site-languages`](../../../packages/site-languages/src/index.ts), which the web ([`sanity/normalizeSiteLocaleConfig.ts`](../../sanity/normalizeSiteLocaleConfig.ts), [`fallbackSiteLocales.ts`](./fallbackSiteLocales.ts) `FALLBACK_SITE_LOCALE_CONFIG`) and the Studio ([`studio/config/sync/supportedLanguages.ts`](../../../studio/config/sync/supportedLanguages.ts)) share. The web adds the default language on top.

## Contents

| File                                           | Role                                                                                                                                                                                                                                                                                                       |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`fallbackSiteLocales.ts`**                   | Minimal **`en`** fallback when `siteLanguageSettings` is missing or invalid; also the locale of `app/global-error.tsx`, which renders outside every layout.                                                                                                                                                |
| **`siteLocalePathUtils.ts`**                   | `createLanguagePathUtils({ defaultLocale, localeIds })` — `localePath`, prefixes, `isAppLocale`. `translationPathsByLocale(translations, pathUtils)` — locale → prefixed path for a document's language variants (slugs differ per language; feeds `hreflang`, the sitemap and the language switch).       |
| **`proxyLocaleFetch.ts`**                      | CDN fetch + short cache for **`proxy.ts`**.                                                                                                                                                                                                                                                                |
| **`paths.ts`**                                 | `isCurrentNavHref`, path normalization (no locale coupling).                                                                                                                                                                                                                                               |
| **`uiLabels.ts`**, **`cookieBannerLabels.ts`** | Fixed UI copy not authored in Sanity (skip link, `aria-label`s, error / 404 fallback, content-refs controls, label fallbacks; the cookie banner's defaults, server-only) per locale; a regional locale uses its base language, then English. Add a locale here when you add one in `siteLanguageSettings`. |
| **`../proxy.ts`** (`web/src/proxy.ts`)         | Rewrites unprefixed URLs to `/{defaultLocale}/…`. Redirects `/{defaultLocale}/…` to unprefixed canonical URLs. Server code that needs the route locale outside the page props (e.g. `[locale]/not-found.tsx`) reads it with `next/root-params` (`locale()`).                                               |

## Flow

1. **Sanity** — editors maintain **`siteLanguageSettings`** (ids, labels, default). First create uses schema **`initialValue`**.
2. **Next** — `fetchSiteLanguageSettings()` (cached) supplies **`[locale]/layout.tsx`** → **`LanguageProvider`** and the nav menus (`src/utils/navHref.ts`, resolved there for the route's locale), **`generateStaticParams`**, and **`ModulesRenderer`** (href building in `module.contentRefs`).
3. User opens `/` or `/about` → **`proxy`** rewrites internally to `/{defaultLocale}/…` using the CDN-backed locale list.
4. User opens `/de/about` → no rewrite; header marks locale `de`.
5. `app/[locale]/layout.tsx` is the root layout: `DocumentShell` server-renders `<html lang={locale}>` for the route's language.
6. `app/[locale]/page.tsx` (and nested routes) read `params.locale`, pass it to the `fetch*` helpers (`$locale` in GROQ), and pass **`siteLocale`** to path utils.
7. **Language switch** — every route page renders `LocaleAlternates` with its document's language variants (`translationsQuery`, linked through `translation.metadata`). `setLocale` in `LanguageContext` sends the switch to the variant in the target language (`/about` → `/de/ueber-uns`), or to that language's home when the document has none there. A page without `LocaleAlternates` (the 404) keeps its path and swaps the locale prefix.

## Studio note

Changing **Site languages** updates the website on the next fetch. **Studio** (`@sanity/document-internationalization`) reads the same document once per session — reload the Studio to pick up a change (no rebuild).
