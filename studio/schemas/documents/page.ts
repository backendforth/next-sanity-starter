import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { defineType } from "sanity";
import { firstLocalizedLabel } from "../../utils/firstLocalizedLabel";
import { titleSlugSource } from "../../utils/titleSlugSource";
import { validatePageSlug } from "../../utils/validateSlug";
import { modulesArrayField } from "../fields/modulesArrayField";
import { PAGE_GROUPS } from "../fields/pageGroups";

export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  icon: DocumentTextIcon,
  groups: PAGE_GROUPS,
  fields: [
    {
      name: "title",
      title: "Title",
      type: "internationalizedArrayString",
      group: "content",
      validation: (rule) => rule.required(),
    },
    {
      name: "slug",
      title: "Path",
      description:
        "URL path for this page (e.g. yoursite.com/my-path). Use lowercase letters, numbers, and hyphens.",
      type: "slug",
      options: {
        maxLength: 96,
        source: titleSlugSource,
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
      titleEntries: "title",
      slug: "slug",
    },
    prepare(selection) {
      const { titleEntries, slug } = selection;
      const segment = slug?.current?.trim();
      const path = segment ? `/${segment}` : "/";
      const title = firstLocalizedLabel(titleEntries, path);
      return {
        title,
        subtitle: title === path ? undefined : path,
      };
    },
  },
});
