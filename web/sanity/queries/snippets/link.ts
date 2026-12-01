import { routePathProjection } from "./routePath";

/**
 * Portable Text annotation and nav row for `link` objects (`studio/schemas/objects/link.ts`).
 * Types: `internal` | `external` | `function` — matches schema only (no download/cookie variants).
 *
 * One `select` branch per type, so TypeGen emits one union member per type, told apart by
 * `linkType`. The trailing default branch covers a link whose `type` is unset or unknown and
 * keeps `linkType` on every member, which is what `isStegaVariant` narrows on. `title` is an
 * `internationalizedArrayString`; the frontend resolves the label via `resolveLinkLabel`,
 * falling back to the referenced document's title for internal links.
 *
 * An internal link carries its target's `path` (`routePathProjection`); a reference to a deleted
 * or unpublished document resolves to `null` and renders as plain text.
 *
 * `func` matches `linkFunctions` (`key`).
 */
export const linkQuery = `
  _key,
  _type,
  title,
  ...select(
    type == "internal" => {
      "linkType": "linkInternal",
      "resolvedReference": reference->{
        title,
        "path": ${routePathProjection}
      }
    },
    type == "external" => {
      "linkType": "linkExternal",
      url,
      blank
    },
    type == "function" => {
      "linkType": "linkFunction",
      "func": func { key }
    },
    { "linkType": null }
  )
`;
