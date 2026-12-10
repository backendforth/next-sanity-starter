import { moduleCarouselQuery } from "./carousel";
import { moduleContentRefsQuery } from "./contentRefs";
import { moduleMediaQuery } from "./media";
import { moduleTextQuery } from "./text";

export const modulesQuery = `modules[hidden != true]{
  _key,
  _type,
  ${moduleTextQuery},
  ${moduleMediaQuery},
  ${moduleCarouselQuery},
  ${moduleContentRefsQuery}
}`;
