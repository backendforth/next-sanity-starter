import { defineField, defineType } from "sanity";

import { requiredWhenEnabled } from "./requiredWhenEnabled";

export const trackerPlausible = defineType({
  name: "trackerPlausible",
  title: "Plausible Analytics",
  type: "object",
  description:
    "Cookie-free, no cross-site identifiers, EU-hosted. Loads before consent. The IP is hashed server-side, so it still needs a lawful basis (usually legitimate interest) and a privacy policy entry.",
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
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "domain",
      title: "Domain",
      description: "Site domain registered in Plausible (e.g. example.com).",
      type: "string",
      validation: (rule) => rule.custom(requiredWhenEnabled("Domain")),
    }),
    defineField({
      name: "scriptUrl",
      title: "Script URL",
      description:
        "Default https://plausible.io/js/script.js. Self-hosted: add the origin to the CSP_ANALYTICS_ORIGINS build variable of the web app.",
      type: "url",
      initialValue: "https://plausible.io/js/script.js",
      validation: (rule) => rule.custom(requiredWhenEnabled("Script URL")),
    }),
    defineField({
      name: "cookieBannerLabel",
      fieldset: "cookieBanner",
      title: "Cookie banner label",
      description: "The provider's name in the cookie preferences.",
      type: "string",
      initialValue: "Plausible Analytics",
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
    select: { enabled: "enabled", domain: "domain" },
    prepare({ enabled, domain }) {
      return {
        title: `Plausible${enabled === false ? " (disabled)" : ""}`,
        subtitle: domain || "No domain",
      };
    },
  },
});
