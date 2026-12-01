import { ErrorOutlineIcon } from "@sanity/icons/ErrorOutline";
import { defineType } from "sanity";

export const errorSettings = defineType({
  name: "errorSettings",
  title: "Error pages",
  type: "document",
  icon: ErrorOutlineIcon,
  fields: [
    {
      name: "notFoundTitle",
      title: "404 — Title",
      description: "The heading of the page a missing address shows.",
      type: "internationalizedArrayString",
      validation: (rule) => rule.required(),
    },
    {
      name: "notFoundBody",
      title: "404 — Body",
      type: "internationalizedArrayRichText",
      description: "The text under it, e.g. where to go instead.",
    },
  ],
  preview: {
    prepare() {
      return {
        title: "Error pages",
      };
    },
  },
});
