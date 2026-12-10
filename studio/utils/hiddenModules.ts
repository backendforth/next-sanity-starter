import type {
  PreviewConfig,
  PreviewValue,
  SchemaTypeDefinition,
  SchemaValidationValue,
  ValidationContext,
} from "sanity";

/** Whether a page-stack entry has its "Hide module?" switch on (`moduleHiddenField()`). */
export function isHiddenModule(entry: unknown): boolean {
  return (
    typeof entry === "object" &&
    entry !== null &&
    (entry as { hidden?: unknown }).hidden === true
  );
}

/**
 * Whether a rule's `context.path` lies inside a page-stack module whose "Hide module?" switch is
 * on (`modules[_key].…`, at any depth: the module itself, its fields, items, media, link
 * annotations).
 */
export function isInHiddenModule(
  context: Pick<ValidationContext, "path" | "document"> | undefined,
): boolean {
  const path = context?.path;
  if (!path || path.length < 2 || path[0] !== "modules") return false;
  const segment = path[1];
  const key =
    typeof segment === "object" && segment !== null && "_key" in segment
      ? segment._key
      : undefined;
  if (typeof key !== "string") return false;
  const modules = (context?.document as { modules?: unknown } | undefined)
    ?.modules;
  return (
    Array.isArray(modules) &&
    modules.some(
      (entry) =>
        (entry as { _key?: unknown } | null)?._key === key &&
        isHiddenModule(entry),
    )
  );
}

/** `validation`, skipped (no rules at all) inside a hidden module. */
function skipInHiddenModule(
  validation: SchemaValidationValue,
): SchemaValidationValue {
  /* Two parameters: Sanity re-runs a builder that takes the context for every value. */
  return (rule, context) => {
    if (isInHiddenModule(context)) return [];
    return typeof validation === "function"
      ? validation(rule, context)
      : validation;
  };
}

/** A module's preview with "Hidden · " in front of its subtitle while the switch is on. */
function markHidden(preview: PreviewConfig | undefined): PreviewConfig {
  const select = preview?.select ?? {};
  const prepare =
    preview?.prepare ?? ((value: Record<string, unknown>) => value);
  return {
    ...preview,
    select: { ...select, hidden: "hidden" },
    prepare(value: Record<string, unknown>, viewOptions) {
      const result = prepare(value, viewOptions) as PreviewValue;
      if (value.hidden !== true) return result;
      const subtitle =
        typeof result.subtitle === "string" && result.subtitle
          ? `Hidden · ${result.subtitle}`
          : "Hidden";
      return { ...result, subtitle };
    },
  };
}

type Definition = Record<string, unknown>;

/** Whether a type has the "Hide module?" switch (`moduleHiddenField()`). */
function hasHiddenSwitch(source: Definition): boolean {
  return (
    typeof source.name === "string" &&
    source.name.startsWith("module.") &&
    Array.isArray(source.fields) &&
    source.fields.some(
      (field) => (field as { name?: unknown } | null)?.name === "hidden",
    )
  );
}

/** One type or field definition with every `validation` in it wrapped, nested ones included. */
function wrapDefinition<T>(definition: T): T {
  if (typeof definition !== "object" || definition === null) return definition;
  const source = definition as Definition;
  const out: Definition = { ...source };
  /* Only where a rule is set: a `validation` on a field of a named type replaces that type's
   * own rules, so wrapping an unset one would drop them. The named type's own rules are wrapped
   * where it is defined. */
  if (source.validation !== undefined) {
    out.validation = skipInHiddenModule(
      source.validation as SchemaValidationValue,
    );
  }
  for (const key of ["fields", "of"] as const) {
    const list = source[key];
    if (Array.isArray(list)) out[key] = list.map(wrapDefinition);
  }
  const marks = source.marks as { annotations?: unknown } | undefined;
  if (marks && Array.isArray(marks.annotations)) {
    out.marks = {
      ...marks,
      annotations: marks.annotations.map(wrapDefinition),
    };
  }
  if (hasHiddenSwitch(source)) {
    out.preview = markHidden(source.preview as PreviewConfig | undefined);
  }
  return out as T;
}

/**
 * The schema with the "Hide module?" switch at work in the Studio: every rule is skipped inside a
 * hidden page-stack module, so an editor can switch a half-finished module off and publish the
 * page, and a module with the switch (`moduleHiddenField()`) gets "Hidden · " in front of its
 * preview subtitle. Applied once in `sanity.config.ts` to every type, the plugins' included, so
 * shared types a module uses (buttons, links, media, rich text, a plugin's field types) and any
 * new module get it too; neither a rule nor a preview needs anything of its own.
 */
export function withHiddenModules(
  types: SchemaTypeDefinition[],
): SchemaTypeDefinition[] {
  return types.map(wrapDefinition);
}
