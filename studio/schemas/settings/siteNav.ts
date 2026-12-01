import { MenuIcon } from "@sanity/icons/Menu";
import { defineType } from "sanity";

/** Main/footer navigation. Web Preview is disabled in Presentation (see `DOCUMENT_TYPES_WITHOUT_WEB_PREVIEW` in `config/presentation/conventions.ts`). */
export const siteNav = defineType({
  name: "siteNav",
  type: "document",
  title: "Navigation",
  icon: MenuIcon,
  fields: [
    {
      title: "Main Menu",
      name: "mainMenu",
      description:
        "The header menu in this order: links, the language switch and the theme toggle where you place them.",
      type: "array",
      of: [
        { type: "link" },
        { type: "nav.languageSwitch" },
        { type: "nav.themeToggle" },
      ],
    },
    {
      title: "Footer Menu",
      name: "footerMenu",
      description:
        "The footer's links, in this order, e.g. Imprint and Privacy Policy.",
      type: "array",
      of: [{ type: "link" }],
    },
  ],
  preview: {
    prepare() {
      return { title: "Navigation" };
    },
  },
});
