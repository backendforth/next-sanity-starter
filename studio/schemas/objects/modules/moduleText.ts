import { TextIcon } from "@sanity/icons/Text";
import { defineType } from "sanity";

import { firstLocalizedLabel } from "../../../utils/firstLocalizedLabel";

export const moduleText = defineType({
  name: "module.text",
  title: "Text",
  description: "A title and rich text.",
  type: "object",
  icon: TextIcon,
  fields: [
    {
      name: "heading",
      title: "Title",
      type: "internationalizedArrayString",
    },
    {
      name: "body",
      title: "Text",
      type: "internationalizedArrayRichTextMedia",
    },
  ],
  preview: {
    select: {
      headingEntries: "heading",
    },
    prepare({ headingEntries }) {
      return {
        title: firstLocalizedLabel(headingEntries, "Text"),
        subtitle: "Text",
      };
    },
  },
});
