import { MenuIcon } from "@sanity/icons/Menu";
import type {
  StructureBuilder,
  StructureResolverContext,
} from "sanity/structure";

import { languageFolderItem } from "../languageFolder";

export function siteNavStructureItem(
  S: StructureBuilder,
  context: StructureResolverContext,
) {
  return languageFolderItem(S, context, {
    type: "siteNav",
    title: "Navigation",
    icon: MenuIcon,
    id: "site-nav",
    singleton: true,
  });
}
