import { CogIcon } from "@sanity/icons/Cog";
import type {
  StructureBuilder,
  StructureResolverContext,
} from "sanity/structure";

import { languageFolderItem } from "../languageFolder";

export function siteSettingsStructureItem(
  S: StructureBuilder,
  context: StructureResolverContext,
) {
  return languageFolderItem(S, context, {
    type: "siteSettings",
    title: "Settings",
    icon: CogIcon,
    id: "site-settings",
    singleton: true,
  });
}
