import { ThLargeIcon } from "@sanity/icons/ThLarge";
import { defineType } from "sanity";

import { PROJECT_URL_PREFIX } from "../../config/presentation/conventions";
import { firstLocalizedLabel } from "../../utils/firstLocalizedLabel";
import { modulesArrayField } from "../fields/modulesArrayField";
import { PAGE_GROUPS } from "../fields/pageGroups";

export const work = defineType({
  name: "work",
  title: "Work",
  type: "document",
  icon: ThLargeIcon,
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
      const title = firstLocalizedLabel(titleEntries, "Work");
      return {
        title,
        subtitle: PROJECT_URL_PREFIX,
      };
    },
  },
});
