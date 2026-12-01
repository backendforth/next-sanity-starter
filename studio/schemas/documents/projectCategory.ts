import { TagIcon } from "@sanity/icons/Tag";
import { defineType } from "sanity";

import { firstLocalizedLabel } from "../../utils/firstLocalizedLabel";

export const projectCategory = defineType({
  name: "projectCategory",
  title: "Project category",
  type: "document",
  icon: TagIcon,
  fields: [
    {
      name: "title",
      title: "Title",
      description:
        "Shows as a tag on project cards and as a filter in Content references.",
      type: "internationalizedArrayString",
      validation: (rule) => rule.required(),
    },
  ],
  preview: {
    select: { title: "title" },
    prepare({ title }) {
      return {
        title: firstLocalizedLabel(title, "Category"),
      };
    },
  },
});
