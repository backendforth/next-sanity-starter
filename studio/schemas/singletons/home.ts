import { HomeIcon } from "@sanity/icons/Home";
import { defineType } from "sanity";

import { firstLocalizedLabel } from "../../utils/firstLocalizedLabel";
import { modulesArrayField } from "../fields/modulesArrayField";
import { PAGE_GROUPS } from "../fields/pageGroups";

export const home = defineType({
  name: "home",
  title: "Home",
  type: "document",
  icon: HomeIcon,
  groups: PAGE_GROUPS,
  fields: [
    {
      name: "title",
      title: "Title",
      type: "internationalizedArrayString",
      group: "content",
      validation: (rule) => rule.required(),
    },
    modulesArrayField({ group: "content" }),
    {
      name: "seo",
      title: "SEO",
      type: "seo.page",
      group: "seo",
    },
  ],
  preview: {
    select: {
      titleEntries: "title",
    },
    prepare(selection) {
      const { titleEntries } = selection;
      const title = firstLocalizedLabel(titleEntries, "Home");
      return {
        title,
        subtitle: "/",
      };
    },
  },
});
