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
      query.push(...constant.SHORTHAND_TAGS[tag]);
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
    
    return {
      query: [...new Set(query)],
      domain: domain
    };
  }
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

  return interpretations.map(result => {
    const excluded = constant.EXCLUDED_TAGS
      .filter(tag => !result.query.includes(`-${tag}`))
      .map(tag => `-${tag}`);
    
    if (constant.FILTER_AI)
      if (["ai", "-ai"].every(t => !result.query.includes(t)))
        excluded.push("-ai");
    
    const query = [...result.query, ...excluded].join(" ").trim();
    return `https://${result.domain}/api/random-post?q=${query}`;
  });
}

[
  "glejoy",
  "joygle",
  "jingle",
  "chip",
  "beary",
  "skribbl"
].forEach(i => console.log(getCandidates(i)));
