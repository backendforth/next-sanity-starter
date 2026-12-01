import { ControlsIcon } from "@sanity/icons/Controls";
import type { StructureResolver } from "sanity/structure";

import { errorSettingsStructureItem } from "./items/errorSettings";
import { homeStructureItem } from "./items/home";
import { pagesStructureItem } from "./items/pages";
import { siteAnalyticsSettingsStructureItem } from "./items/siteAnalyticsSettings";
import { siteCookieBannerStructureItem } from "./items/siteCookieBanner";
import { siteLanguageSettingsStructureItem } from "./items/siteLanguageSettings";
import { siteNavStructureItem } from "./items/siteNav";
import { siteSettingsStructureItem } from "./items/siteSettings";
import { workGroupStructureItem } from "./items/workGroup";

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Content")
    .items([
      homeStructureItem(S, context),
      workGroupStructureItem(S, context),
      pagesStructureItem(S, context),
      S.divider(),
      S.listItem()
        .title("Settings")
        .icon(ControlsIcon)
        .child(
          S.list()
            .title("Settings")
            .items([
              siteLanguageSettingsStructureItem(S),
              siteSettingsStructureItem(S, context),
              siteNavStructureItem(S, context),
              errorSettingsStructureItem(S, context),
              siteCookieBannerStructureItem(S, context),
              siteAnalyticsSettingsStructureItem(S),
            ]),
        ),
    ]);
