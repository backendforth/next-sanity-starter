import { SearchIcon } from "@sanity/icons/Search";
import { TextIcon } from "@sanity/icons/Text";
import type { FieldGroupDefinition } from "sanity";

/**
 * The tabs of every document that is a page (`home`, `page`, `work`, `project`), so all of them
 * edit the same way (AGENTS.md → "Studio forms and structure"):
 *
 * - Content, the default tab: what the page shows, in the order it shows it (title and path,
 *   then the modules or the body), then what only cards show.
 * - SEO.
 *
 * Content is the default, so the Studio opens a page on it instead of on "All fields". The
 * documents list their fields in tab order, so "All fields" reads the same. Every field of a
 * page belongs to exactly one tab; a project adds tabs here, not in the document.
 */
export const PAGE_GROUPS = [
  { name: "content", title: "Content", icon: TextIcon, default: true },
  { name: "seo", title: "SEO", icon: SearchIcon },
] satisfies FieldGroupDefinition[];
