import { LockIcon } from "@sanity/icons/Lock";
import type {
  StructureBuilder,
  StructureResolverContext,
} from "sanity/structure";

import { languageFolderItem } from "../languageFolder";

export function siteCookieBannerStructureItem(
  S: StructureBuilder,
  context: StructureResolverContext,
) {
  return languageFolderItem(S, context, {
    type: "siteCookieBanner",
    title: "Cookie Banner",
    icon: LockIcon,
    id: "site-cookie-banner",
    singleton: true,
  });
}
