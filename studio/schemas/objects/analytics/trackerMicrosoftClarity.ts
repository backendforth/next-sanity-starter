import { defineField, defineType } from "sanity";
import { CONTROLLER_CHECKLIST } from "./complianceNotes";
import { requiredWhenEnabled } from "./requiredWhenEnabled";

export const trackerMicrosoftClarity = defineType({
  name: "trackerMicrosoftClarity",
  title: "Microsoft Clarity",
  type: "object",
  description:
    "Session recording: pointer, clicks, and DOM snapshots — can capture form input. Mask inputs in Clarity first. Microsoft (US). Systematic monitoring, so may need a DPIA (Art. 35). " +
    CONTROLLER_CHECKLIST,
  fieldsets: [
    {
      name: "cookieBanner",
      title: "Cookie banner",
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    defineField({
      name: "enabled",
      title: "Enabled",
      description:
        "Withdrawing consent reloads the page — Clarity's recorder cannot be stopped in place.",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "projectId",
      title: "Project ID",
      description: "Clarity project ID from the Clarity dashboard.",
      type: "string",
      validation: (rule) => rule.custom(requiredWhenEnabled("Project ID")),
    }),
    defineField({
      name: "cookieBannerLabel",
      fieldset: "cookieBanner",
      title: "Cookie banner label",
      description: "The provider's name in the cookie preferences.",
      type: "string",
      initialValue: "Microsoft Clarity",
    }),
    defineField({
      name: "cookieBannerDescription",
      fieldset: "cookieBanner",
      title: "Cookie banner description",
      description:
        "Shown in every language. Empty = the default text in the visitor's language.",
      type: "text",
      rows: 2,
    }),
  ],
  preview: {
    select: { enabled: "enabled", projectId: "projectId" },
    prepare({ enabled, projectId }) {
      return {
        title: `Microsoft Clarity${enabled === false ? " (disabled)" : ""}`,
        subtitle: projectId || "No project ID",
      };
    },
  },
});
