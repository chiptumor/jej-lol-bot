import { getCandidates } from "./get-candidates.js";

export async function getPost(query) {
  try {
    const candidates = getCandidates(query);
    const promises = candidates.map(async candidate => {
      const json = await fetch(candidate.url).then(r => r.json());
      return {
        path: json.url,
        domain: candidate.domain
      };
    });
    
    const posts = await Promise.all(promises);

    const first = posts.find(j => j.path);
    if (!first) return "no image found";
    else return `https://${first.domain}${first.path}`;
  } catch (error) {
    return `unknown error (${error.name}: ${error.message}`;
  }
}
