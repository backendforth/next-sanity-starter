import { HomeIcon } from "@sanity/icons/Home";
import { defineType } from "sanity";
import { onePerLanguage } from "../../utils/onePerLanguage";
import { plainLabel } from "../../utils/plainLabel";
import { languageField } from "../fields/languageField";
import { modulesArrayField } from "../fields/modulesArrayField";
import { PAGE_GROUPS } from "../fields/pageGroups";

export const home = defineType({
  name: "home",
  title: "Home",
  type: "document",
  validation: onePerLanguage,
  icon: HomeIcon,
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
    select: { title: "title", language: "language" },
    prepare({ title, language }) {
      return {
        title: plainLabel(title, "Home"),
        subtitle: language ? `/ · ${language}` : "/",
      };
    },
  },
});
