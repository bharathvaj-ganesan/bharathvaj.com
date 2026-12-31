import type { CollectionEntry } from "astro:content";
import postFilter from "./postFilter";
import { slugifyAll } from "./slugify";

/**
 * Posts that share tags with the given post. A tag used by few posts says more
 * about the topic than a common one, so it counts for more. Ties go to the
 * newer post.
 */
const getRelatedPosts = (
  post: CollectionEntry<"blog">,
  posts: CollectionEntry<"blog">[],
  limit = 3
) => {
  const published = posts.filter(postFilter);
  const tagCounts = new Map<string, number>();
  for (const { data } of published) {
    for (const tag of new Set(slugifyAll(data.tags))) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  const postTags = new Set(slugifyAll(post.data.tags));
  postTags.delete("others"); // the default tag for untagged posts

  return published
    .filter(({ id }) => id !== post.id)
    .map(candidate => ({
      candidate,
      score: [...new Set(slugifyAll(candidate.data.tags))]
        .filter(tag => postTags.has(tag))
        .reduce((sum, tag) => sum + 1 / tagCounts.get(tag)!, 0),
    }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.candidate.data.pubDatetime.getTime() -
          a.candidate.data.pubDatetime.getTime()
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate);
};

export default getRelatedPosts;
