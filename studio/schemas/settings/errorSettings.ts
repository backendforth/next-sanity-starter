import { ErrorOutlineIcon } from "@sanity/icons/ErrorOutline";
import { defineType } from "sanity";
import { onePerLanguage } from "../../utils/onePerLanguage";
import { languageField } from "../fields/languageField";

export const errorSettings = defineType({
  name: "errorSettings",
  title: "Error pages",
  type: "document",
  validation: onePerLanguage,
  icon: ErrorOutlineIcon,
  fields: [
    languageField,
    {
      name: "notFoundTitle",
      title: "404 — Title",
      description: "The heading of the page a missing address shows.",
      type: "string",
      validation: (rule) => rule.required(),
    },
    {
      name: "notFoundBody",
      title: "404 — Body",
      type: "richText",
      description: "The text under it, e.g. where to go instead.",
    },
  ],
  preview: {
    select: { language: "language" },
    prepare({ language }) {
      return {
        title: "Error pages",
        subtitle: language || undefined,
      };
    },
  },
});
