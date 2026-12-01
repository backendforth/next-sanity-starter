import { ThLargeIcon } from "@sanity/icons/ThLarge";
import type {
  StructureBuilder,
  StructureResolverContext,
} from "sanity/structure";

import { languageFolderItem } from "../languageFolder";

/** The work landing (`work`): one document per language, each opened from its language. */
export function workStructureItem(
  S: StructureBuilder,
  context: StructureResolverContext,
) {
  return languageFolderItem(S, context, {
    type: "work",
    title: "Work",
    icon: ThLargeIcon,
    id: "work",
    singleton: true,
  });
}
