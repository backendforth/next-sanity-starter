import { DocumentsIcon } from "@sanity/icons/Documents";
import { defineType } from "sanity";
import { plainLabel } from "../../../utils/plainLabel";
import {
  type ContentRefSelectionMode,
  type ContentRefSourceScope,
  contentRefReferenceFilter,
  NEWEST_FIRST_SUGGESTIONS,
  PAGE_REFERENCES,
  PROJECT_REFERENCES,
  sameLanguageReferenceFilter,
} from "../../constants/references";

type ContentRefsParent = {
  sourceScope?: ContentRefSourceScope;
  selection?: ContentRefSelectionMode;
};

function scopeFromParent(parent: ContentRefsParent | undefined) {
  return parent?.sourceScope ?? "all";
}

const SOURCE_SCOPE_LABELS: Record<ContentRefSourceScope, string> = {
  all: "All sources",
  pages: "Pages",
  projects: "Projects",
};

const SELECTION_LABELS: Record<ContentRefSelectionMode, string> = {
  all: "All documents",
  selected: "Selected only",
};

export const moduleContentRefs = defineType({
  name: "module.contentRefs",
  title: "Content references",
  description:
    "Cards linking to pages or projects: all of them or a selection, projects with an optional category filter.",
  type: "object",
  icon: DocumentsIcon,
  fields: [
    {
      name: "heading",
      title: "Title",
      type: "string",
    },
    {
      name: "sourceScope",
      title: "Sources",
      description: "Which document types to include in this module.",
      type: "string",
      options: {
        list: [
          { title: "All sources", value: "all" },
          { title: "Pages", value: "pages" },
          { title: "Projects", value: "projects" },
        ],
        layout: "radio",
      },
      initialValue: "all",
      validation: (rule) => rule.required(),
    },
    {
      name: "showProjectFilters",
      title: "Show category filters",
      description: "Only applies when Sources is Projects.",
      type: "boolean",
      initialValue: true,
      hidden: ({ parent }) =>
        (parent as ContentRefsParent)?.sourceScope !== "projects",
    },
    {
      name: "selection",
      title: "Selection",
      description:
        "All: every document matching the source filter (in the current language). Selected: hand-picked references only.",
      type: "string",
      options: {
        list: [
          { title: "All documents", value: "all" },
          { title: "Selected only", value: "selected" },
        ],
        layout: "radio",
      },
      initialValue: "selected",
      validation: (rule) => rule.required(),
    },
    {
      name: "references",
      title: "References",
      type: "array",
      of: [
        {
          type: "reference",
          weak: true,
          to: [...PAGE_REFERENCES, ...PROJECT_REFERENCES],
          options: {
            ...NEWEST_FIRST_SUGGESTIONS,
            filter: sameLanguageReferenceFilter(({ parent }) =>
              contentRefReferenceFilter(
                scopeFromParent(parent as ContentRefsParent),
              ),
            ),
          },
        },
      ],
      hidden: ({ parent }) =>
        (parent as ContentRefsParent)?.selection !== "selected",
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as ContentRefsParent | undefined;
          if (parent?.selection !== "selected") return true;
          if (!Array.isArray(value) || value.length === 0) {
            return "Add at least one reference.";
          }
          return true;
        }),
    },
  ],
  preview: {
    select: {
      heading: "heading",
      sourceScope: "sourceScope",
      selection: "selection",
      showProjectFilters: "showProjectFilters",
      refCount: "references",
    },
    prepare({ heading, sourceScope, selection, showProjectFilters, refCount }) {
      const title = plainLabel(heading, "Content references");
      const scopeLabel =
        SOURCE_SCOPE_LABELS[(sourceScope as ContentRefSourceScope) ?? "all"] ??
        "All sources";
      const selectionLabel =
        SELECTION_LABELS[
          (selection as ContentRefSelectionMode) ?? "selected"
        ] ?? "Selected only";
      const count = Array.isArray(refCount) ? refCount.length : 0;
      const filters =
        sourceScope === "projects" && showProjectFilters ? " · filters" : "";
      const subtitle =
        selection === "all"
          ? `Content references · ${selectionLabel} · ${scopeLabel}${filters}`
          : `Content references · ${count} selected · ${scopeLabel}${filters}`;
      return {
        title,
        subtitle,
      };
    },
  },
});
