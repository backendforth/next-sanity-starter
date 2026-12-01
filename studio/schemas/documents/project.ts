import { CaseIcon } from "@sanity/icons/Case";
import { defineType, type PreviewValue } from "sanity";

import { PROJECT_URL_PREFIX } from "../../config/presentation/conventions";
import { firstLocalizedLabel } from "../../utils/firstLocalizedLabel";
import { titleSlugSource } from "../../utils/titleSlugSource";
import { validateSlug } from "../../utils/validateSlug";
import { NEWEST_FIRST_SUGGESTIONS } from "../constants/references";
import { PAGE_GROUPS } from "../fields/pageGroups";

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  icon: CaseIcon,
  groups: PAGE_GROUPS,
  fieldsets: [
    {
      name: "card",
      title: "Card",
      description:
        "How the project shows on content cards. The project page doesn't show these.",
    },
  ],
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
        "URL path for this project (e.g. yoursite.com/work/my-path). Use lowercase letters, numbers, and hyphens.",
      type: "slug",
      options: {
        maxLength: 96,
        source: titleSlugSource,
      },
      validation: validateSlug,
      group: "content",
    },
    {
      name: "body",
      title: "Body",
      type: "internationalizedArrayRichTextMedia",
      group: "content",
    },
    {
      name: "titleMedia",
      title: "Title media",
      type: "module.media",
      group: "content",
      fieldset: "card",
      /* `module.media` checks its own type and asset fields. */
      validation: (rule) => rule.required(),
    },
    {
      name: "categories",
      title: "Categories",
      type: "array",
      of: [
        {
          type: "reference",
          to: [{ type: "projectCategory" }],
          options: {
            ...NEWEST_FIRST_SUGGESTIONS,
          },
        },
      ],
      group: "content",
      fieldset: "card",
    },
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
      titleMediaType: "titleMedia.type",
      titleMediaImage: "titleMedia.imageContent.image",
      titleMediaVideoPoster: "titleMedia.videoContent.poster",
      titleMediaLoopPoster: "titleMedia.videoLoopContent.poster",
    },
    prepare(selection) {
      const {
        titleEntries,
        slug,
        titleMediaType,
        titleMediaImage,
        titleMediaVideoPoster,
        titleMediaLoopPoster,
      } = selection;
      const segment = slug?.current?.trim();
      const path = segment
        ? `${PROJECT_URL_PREFIX}/${segment}`
        : PROJECT_URL_PREFIX;
      const title = firstLocalizedLabel(titleEntries, path);

      type PreviewMedia = NonNullable<PreviewValue["media"]>;
      let media: PreviewMedia = CaseIcon as PreviewMedia;
      if (titleMediaType === "image" && titleMediaImage) {
        media = titleMediaImage as PreviewMedia;
      } else if (titleMediaType === "video" && titleMediaVideoPoster) {
        media = titleMediaVideoPoster as PreviewMedia;
      } else if (titleMediaType === "loop" && titleMediaLoopPoster) {
        media = titleMediaLoopPoster as PreviewMedia;
      }

      return {
        title,
        subtitle: title === path ? undefined : path,
        media,
      };
    },
  },
});
