import { CaseIcon } from "@sanity/icons/Case";
import type {
  StructureBuilder,
  StructureResolverContext,
} from "sanity/structure";

import { languageFolderItem } from "../languageFolder";

/** Projects (`project`), per language and newest first, as content-ref lists order them. */
export function projectsStructureItem(
  S: StructureBuilder,
  context: StructureResolverContext,
) {
  return languageFolderItem(S, context, {
    type: "project",
    title: "Projects",
    icon: CaseIcon,
    ordering: [{ field: "_createdAt", direction: "desc" }],
  });
}
