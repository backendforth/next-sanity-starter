import { ThLargeIcon } from "@sanity/icons/ThLarge";
import { defineType } from "sanity";
import { PROJECT_URL_PREFIX } from "../../config/presentation/conventions";
import { onePerLanguage } from "../../utils/onePerLanguage";
import { plainLabel } from "../../utils/plainLabel";
import { languageField } from "../fields/languageField";
import { modulesArrayField } from "../fields/modulesArrayField";
import { PAGE_GROUPS } from "../fields/pageGroups";

export const work = defineType({
  name: "work",
  title: "Work",
  type: "document",
  validation: onePerLanguage,
  icon: ThLargeIcon,
  groups: PAGE_GROUPS,
  fields: [
    languageField,
    {
      name: "title",
      title: "Title",
      type: "string",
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
      title: "title",
      language: "language",
    },
    prepare({ title, language }) {
      const headline = plainLabel(title, "Work");
      return {
        title: headline,
        subtitle: language
          ? `${PROJECT_URL_PREFIX} · ${language}`
          : PROJECT_URL_PREFIX,
      };
    },
  },
});
