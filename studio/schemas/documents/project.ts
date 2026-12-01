import { CaseIcon } from "@sanity/icons/Case";
import { defineType, type PreviewValue } from "sanity";
import { PROJECT_URL_PREFIX } from "../../config/presentation/conventions";
import { plainLabel } from "../../utils/plainLabel";
import { isUniquePerLanguage, validateSlug } from "../../utils/validateSlug";
import {
  NEWEST_FIRST_SUGGESTIONS,
  PROJECT_CATEGORY_REFERENCE_FILTER,
  sameLanguageReferenceFilter,
} from "../constants/references";
import { languageField } from "../fields/languageField";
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
        "URL path for this project (e.g. yoursite.com/work/my-path). Use lowercase letters, numbers, and hyphens. The same slug may be reused on different language variants.",
      type: "slug",
      options: {
        maxLength: 96,
        source: "title",
        isUnique: isUniquePerLanguage,
      },
      validation: validateSlug,
      group: "content",
    },
    {
      name: "body",
      title: "Body",
      type: "richTextMedia",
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
            filter: sameLanguageReferenceFilter(
              PROJECT_CATEGORY_REFERENCE_FILTER,
            ),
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
      title: "title",
      slug: "slug",
      language: "language",
      titleMediaType: "titleMedia.type",
      titleMediaImage: "titleMedia.imageContent.image",
      titleMediaVideoPoster: "titleMedia.videoContent.poster",
      titleMediaLoopPoster: "titleMedia.videoLoopContent.poster",
    },
    prepare(selection) {
      const {
        title,
        slug,
        language,
        titleMediaType,
        titleMediaImage,
        titleMediaVideoPoster,
        titleMediaLoopPoster,
      } = selection;
      const segment = slug?.current?.trim();
      const path = segment
        ? `${PROJECT_URL_PREFIX}/${segment}`
        : PROJECT_URL_PREFIX;
      const headline = plainLabel(title, path);

      type PreviewMedia = NonNullable<PreviewValue["media"]>;
      let media: PreviewMedia = CaseIcon as PreviewMedia;
      if (titleMediaType === "image" && titleMediaImage) {
        media = titleMediaImage as PreviewMedia;
      } else if (titleMediaType === "video" && titleMediaVideoPoster) {
        media = titleMediaVideoPoster as PreviewMedia;
      } else if (titleMediaType === "loop" && titleMediaLoopPoster) {
        media = titleMediaLoopPoster as PreviewMedia;
      }

      const subtitle = language ? `${path} · ${language}` : path;
      return {
        title: headline,
        subtitle: headline === path ? undefined : subtitle,
        media,
      };
    },
  },
});
