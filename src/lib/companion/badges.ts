import "server-only";
import { cache } from "react";
import { getCompanionBadges } from "./connections";

/**
 * Tab-bar counts, or null while the profile isn't live. Memoised per request:
 * the layout and the page both ask, and only one of them reaches the database.
 */
export const companionBadges = cache((userId: string) => getCompanionBadges(userId));
