import { defineField } from "sanity";

/**
 * Whether a module field's `path` is a direct field of a page-stack entry
 * (`modules[_key].<field>`): a module nested in another one (a carousel slide) or inline in rich
 * text has a longer path.
 */
export function isPageStackField(
  path: readonly unknown[] | undefined,
): boolean {
  return path?.length === 3 && path[0] === "modules";
}

/**
 * A page-stack module's "Hide module?" switch, every module's first field. While it is on, the
 * site skips the module (the queries select `modules[hidden != true]`) and none of its rules
 * run, so a draft module with empty required fields can be published, and its preview subtitle
 * starts with "Hidden" (`withHiddenModules`, `utils/hiddenModules.ts`). Hidden where the
 * module isn't a page-stack entry.
 */
export function moduleHiddenField() {
  return defineField({
    name: "hidden",
    title: "Hide module?",
    description:
      "While this is on, the module doesn't show on the site and its required fields may stay empty.",
    type: "boolean",
    initialValue: false,
    hidden: ({ path }) => !isPageStackField(path),
  });
}
