import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { defineType } from "sanity";
import { plainLabel } from "../../utils/plainLabel";
import {
  isUniquePerLanguage,
  validatePageSlug,
} from "../../utils/validateSlug";
import { languageField } from "../fields/languageField";
import { modulesArrayField } from "../fields/modulesArrayField";
import { PAGE_GROUPS } from "../fields/pageGroups";

export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  icon: DocumentTextIcon,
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
    {
      name: "slug",
      title: "Path",
      description:
        "URL path for this page (e.g. yoursite.com/my-path). Use lowercase letters, numbers, and hyphens. The same slug may be reused on different language variants.",
      type: "slug",
      options: {
        maxLength: 96,
        source: "title",
        isUnique: isUniquePerLanguage,
      },
      validation: validatePageSlug,
      group: "content",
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
      slug: "slug",
      language: "language",
    },
    prepare({ title, slug, language }) {
      const segment = slug?.current?.trim();
      const path = segment ? `/${segment}` : "/";
      const headline = plainLabel(title, path);
      const subtitle = language ? `${path} · ${language}` : path;
      return {
        title: headline,
        subtitle: headline === path ? undefined : subtitle,
      };
    },
  },
});
