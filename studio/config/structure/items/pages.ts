import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import type {
  StructureBuilder,
  StructureResolverContext,
} from "sanity/structure";

import { languageFolderItem } from "../languageFolder";

/** Pages (`page`), per language and by title. */
export function pagesStructureItem(
  S: StructureBuilder,
  context: StructureResolverContext,
) {
  return languageFolderItem(S, context, {
    type: "page",
    title: "Pages",
    icon: DocumentTextIcon,
    ordering: [{ field: "title", direction: "asc" }],
  });
}
