import { ThLargeIcon } from "@sanity/icons/ThLarge";
import type {
  StructureBuilder,
  StructureResolverContext,
} from "sanity/structure";

import { projectCategoriesStructureItem } from "./projectCategories";
import { projectsStructureItem } from "./projects";
import { workStructureItem } from "./work";

/** Work landing + project documents — same pattern as the Settings group. */
export function workGroupStructureItem(
  S: StructureBuilder,
  context: StructureResolverContext,
) {
  return S.listItem()
    .title("Work")
    .icon(ThLargeIcon)
    .id("work-group")
    .child(
      S.list()
        .title("Work")
        .items([
          workStructureItem(S, context),
          projectsStructureItem(S, context),
          projectCategoriesStructureItem(S, context),
        ]),
    );
}
