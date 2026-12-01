import type { PreviewProps } from "sanity";

import { renderPreviewMedia } from "./previewMedia";

const kickerStyle = {
  fontSize: "0.68rem",
  textTransform: "uppercase" as const,
  letterSpacing: "0.04em",
  opacity: 0.6,
  marginBottom: 2,
};

const thumbStyle = {
  position: "relative" as const,
  width: 56,
  height: 56,
  flexShrink: 0,
  borderRadius: 4,
  overflow: "hidden" as const,
  background: "var(--card-muted-bg-color, rgba(0,0,0,0.06))",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

/**
 * Compact row preview for a module in document **modules** arrays (not portable text):
 * thumbnail, optional kicker line, title, subtitle.
 */
export function moduleRowPreview(kicker?: string) {
  // biome-ignore lint/correctness/noComponentHookFactories: called once per module at schema definition time, so the component identity is stable.
  return function ModuleRowPreview(props: PreviewProps) {
    const { title, subtitle, media } = props;

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "4px 0",
        }}
      >
        <div style={thumbStyle}>
          {renderPreviewMedia(media, { width: 112, height: 112, iconSize: 28 })}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          {kicker ? <div style={kickerStyle}>{kicker}</div> : null}
          {title ? (
            <div
              style={{ fontWeight: 600, fontSize: "0.85rem", lineHeight: 1.25 }}
            >
              {typeof title === "string" ? title : String(title)}
            </div>
          ) : null}
          {subtitle ? (
            <div
              style={{
                opacity: 0.75,
                fontSize: "0.75rem",
                marginTop: 2,
                lineHeight: 1.3,
              }}
            >
              {typeof subtitle === "string" ? subtitle : String(subtitle)}
            </div>
          ) : null}
        </div>
      </div>
    );
  };
}
