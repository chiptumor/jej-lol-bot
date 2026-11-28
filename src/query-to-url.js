import * as constant from "./constants.js";

const siteGlueTags = new Set([
  ...Object.keys(constant.DOMAINS),
  ...Object.keys(constant.ALIASES),
  ...Object.keys(constant.SITE_SPECIFIC_TAGS)
]);

function buildResult(tags) {
  const query = [];
  let domain = constant.DEFAULT_DOMAIN;
  
  for (let tag of tags) {
    const isDefault = domain === constant.DEFAULT_DOMAIN;
    
    if (!(tag = (constant.ALIASES[tag] ?? tag).trim()))
      continue;
    
    if (constant.SHORTHAND_TAGS[tag]) {
      query.push(...const.SHORTHAND_TAGS[tag]);
      continue;
    }
    
    if (isDefault && constant.DOMAINS[tag]) {
      domain = constant.DOMAINS[tag];
      continue;
    }
    
    query.push(tag);
    
    if (constant.SITE_SPECIFIC_TAGS[tag]) {
      const site = constant.SITE_SPECIFIC_TAGS[tag];
      
      if (isDefault)
        domain = constant.DOMAINS[site];
      else
        query.unshift(site);
    }
    
    const unique = [...new Set(query)];
    return {
      query: unique.join(" ").trim(),
      queryTags: unique,
      domain: domain
    };
  }
}

export function queryToUrl(query) {
  const tags = query.replaceAll(",", " ").split(" ").filter(Boolean);
  const primary = buildResult(tags);
  const interpretations = [primary];
  
  const firstTag = tags[0] ?? "";
  if (!siteGlueTags.has(firstTag)) {
    let prefix = "";
    for (const siteTag of siteGlueTags)
      if (
        siteTag.length < firstTag.length
        && siteTag.length > prefix.length
        && firstTag.startsWith(siteTag))
        prefix = siteTag;
        
    const gleTag = "gle";
    
    if (prefix) {
      interpretations.push(buildResult([
        prefix,
        firstTag.slice(0, -gleTag.length),
        ...tags.slice(1)
      ]));
    } else if (
      firstTag.endsWith(gleTag)
      && firstTag.length > gleTag.length
    ) {
      interpretations.push(buildResult([
        gleTag,
        firstTag.slice(0, -gleTag.length),
        ...tags.slice(1)
      ]));
    }
  }
  
  // ...
}
