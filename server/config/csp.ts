const GOOGLE_FONTS_STYLESHEETS = "https://fonts.googleapis.com";
const GOOGLE_FONTS_FILES = "https://fonts.gstatic.com";

export function buildCspDirectives(): Record<string, string[]> {
  return {
    defaultSrc: ["'self'"],
    baseUri: ["'self'"],
    objectSrc: ["'none'"],
    frameAncestors: ["'none'"],
    formAction: ["'self'"],
    scriptSrc: ["'self'"],
    scriptSrcAttr: ["'none'"],
    styleSrc: ["'self'", "'unsafe-inline'", GOOGLE_FONTS_STYLESHEETS],
    fontSrc: ["'self'", "data:", GOOGLE_FONTS_FILES],
    imgSrc: ["'self'", "data:", "blob:", "https:"],
    connectSrc: ["'self'"],
    upgradeInsecureRequests: [],
  };
}
