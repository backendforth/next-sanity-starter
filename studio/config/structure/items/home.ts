import { HomeIcon } from "@sanity/icons/Home";
import type {
  StructureBuilder,
  StructureResolverContext,
} from "sanity/structure";

import { languageFolderItem } from "../languageFolder";

/** Home (`home`): one document per language, each opened from its language. */
export function homeStructureItem(
  S: StructureBuilder,
  context: StructureResolverContext,
) {
  return languageFolderItem(S, context, {
    type: "home",
    title: "Home",
    icon: HomeIcon,
    singleton: true,
  });
}
