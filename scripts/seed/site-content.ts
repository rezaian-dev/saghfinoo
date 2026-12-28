// Site content (menus, footer, contact options, cities) upserted into MongoDB by `npm run seed`.
// Icons are keys; the app renders them with <SiteIcon />.
import type { SiteContentMap } from "../../src/lib/site/site-content-types";
import content from "./site-content.json";

export const siteContent = content as SiteContentMap;
