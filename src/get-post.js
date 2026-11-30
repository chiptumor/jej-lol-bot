import { getCandidates } from "./get-candidates.js";

export async function getPost(query) {

  const candidates = getCandidates(query);
  console.debug(candidates);
  const promises = candidates.map(async candidate => {
    const json = await fetch(candidate.url).then(r => r.json());
    console.debug(json);
    return {
      path: json.url,
      domain: candidate.domain
    };
  });
  const posts = await Promise.all(promises);
  console.debug(posts);

  const first = posts.find(j => j.path);
  console.debug(first);
  if (!first) return "no image found";
  else return `https://${first.domain}${first.path}`;
}
