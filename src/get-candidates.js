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
    if (!(tag = (constant.ALIASES[tag] ?? tag).trim()))
      continue;
    
    if (constant.SHORTHAND_TAGS[tag]) {
      query.push(...constant.SHORTHAND_TAGS[tag]);
      continue;
    }
    
    query.push(tag);
    
    if (constant.DOMAINS[tag]) {
      domain = constant.DOMAINS[tag];
      continue;
    }
    
    if (constant.SITE_SPECIFIC_TAGS[tag]) {
      const site = constant.SITE_SPECIFIC_TAGS[tag];
      
      domain = constant.DOMAINS[site];
      query.unshift(site);
    }
  }
    
  return {
    query: [...new Set(query)],
    domain: domain
  };
}

export function getCandidates(query) {
  const tags = query.replaceAll(",", " ").split(" ").filter(Boolean);
  const interpretations = [buildResult(tags)];
  
  const firstTag = tags[0] ?? "";
  if (!siteGlueTags.has(firstTag)) {
    let prefix = "";
    for (const siteTag of siteGlueTags)
      if (
        siteTag.length < firstTag.length
        && siteTag.length > prefix.length
        && firstTag.startsWith(siteTag)
      )
        prefix = siteTag;
        
    const gleTag = "gle";
    
    if (prefix) {
      interpretations.push(buildResult([
        prefix,
        firstTag.slice(prefix.length),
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

  return interpretations.map(result => {
    const excluded = constant.EXCLUDED_TAGS
      .filter(tag => !result.query.includes(`-${tag}`))
      .map(tag => `-${tag}`);
      
    const query = [...result.query, ...excluded].join(" ").trim();
    const softExclude = (
      constant.PREFER_NO_AI
      && ["ai", "-ai"].every(t => !result.query.includes(t))
    )
      ? "&soft_exclude=ai"
      : "";
    
    return {
      ...result,
      url: `https://${result.domain}/api/random-post?q=${query}${softExclude}`
    };
  });
}
