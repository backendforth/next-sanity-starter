import { ErrorOutlineIcon } from "@sanity/icons/ErrorOutline";
import type {
  StructureBuilder,
  StructureResolverContext,
} from "sanity/structure";

import { languageFolderItem } from "../languageFolder";

export function errorSettingsStructureItem(
  S: StructureBuilder,
  context: StructureResolverContext,
) {
  return languageFolderItem(S, context, {
    type: "errorSettings",
    title: "Error pages",
    icon: ErrorOutlineIcon,
    id: "error-settings",
    singleton: true,
  });
}
