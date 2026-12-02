import { SearchIcon } from "@sanity/icons/Search";
import { TextIcon } from "@sanity/icons/Text";
import { ThListIcon } from "@sanity/icons/ThList";
import type { FieldGroupDefinition } from "sanity";

/**
 * The tabs of every document that is a page (`home`, `page`, `work`), so all of them edit the
 * same way (AGENTS.md → "Studio forms and structure", `docs/adr/0002-studio-form-and-language-folders.md`):
 *
 * - Modules: the `modules[]` stack alone, the part editors work on most.
 * - SEO.
 *
 * No tab is the default, so the Studio opens a page on "All fields": title and path on top (they
 * belong to no tab), then the fields of the tabs in this order. The tabs only filter.
 */
export const PAGE_GROUPS = [
  { name: "modules", title: "Modules", icon: ThListIcon },
  { name: "seo", title: "SEO", icon: SearchIcon },
] satisfies FieldGroupDefinition[];

/**
 * A project's tabs: Text (its body alone) and SEO, opened on "All fields" like a page. Title,
 * path and what only cards show (title media, categories) belong to no tab.
 */
export const PROJECT_GROUPS = [
  { name: "text", title: "Text", icon: TextIcon },
  { name: "seo", title: "SEO", icon: SearchIcon },
] satisfies FieldGroupDefinition[];
