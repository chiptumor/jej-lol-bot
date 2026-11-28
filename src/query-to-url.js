import * as constant from "./constants.js";

const siteGlueWords = new Set([
  ...Object.keys(constant.DOMAINS),
  ...Object.keys(constant.ALIASES),
  ...Object.keys(constant.SITE_SPECIFIC_TAGS)
]);

function buildResult(query) {
  const queryWords = [];
  const displayWords = [];
  // ...
}

export function queryToUrl(query) {
  // ...
}
