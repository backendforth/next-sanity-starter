import { TagIcon } from "@sanity/icons/Tag";
import type {
  StructureBuilder,
  StructureResolverContext,
} from "sanity/structure";

import { languageFolderItem } from "../languageFolder";

/** Project categories (`projectCategory`), per language and by title. */
export function projectCategoriesStructureItem(
  S: StructureBuilder,
  context: StructureResolverContext,
) {
  return languageFolderItem(S, context, {
    type: "projectCategory",
    title: "Categories",
    icon: TagIcon,
    ordering: [{ field: "title", direction: "asc" }],
  });
}
