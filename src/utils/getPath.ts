import { BLOG_PATH } from "@/content.config";
import { slugifyStr } from "./slugify";

/**
 * Get full path of a blog post
 * @param id - id of the blog post (aka slug)
 * @param filePath - the blog post full file location
 * @param includeBase - whether to include the section prefix in return value
 * @returns blog post path, ending in "/" when it includes the section prefix
 */
export function getPath(
  id: string,
  filePath: string | undefined,
  includeBase = true,
  type: string = "other"
) {
  const pathSegments = filePath
    ?.replace(BLOG_PATH, "")
    .split("/")
    .filter(path => path !== "") // remove empty string in the segments ["", "other-path"] <- empty string will be removed
    .filter(path => !path.startsWith("_")) // exclude directories start with underscore "_"
    .slice(0, -1) // remove the last segment_ file name_ since it's unnecessary
    .map(segment => slugifyStr(segment)); // slugify each segment path

  const basePath = includeBase ? (type === "til" ? "/til" : "/posts") : "";

  // Making sure `id` does not contain the directory
  const blogId = id.split("/");
  const slug = blogId.length > 0 ? blogId.slice(-1) : blogId;

  // If not inside the sub-dir, simply return the file path
  // The site serves pages at URLs ending in "/", so link there directly
  const suffix = includeBase ? "/" : "";
  if (!pathSegments || pathSegments.length < 1) {
    return [basePath, slug].join("/") + suffix;
  }

  return [basePath, ...pathSegments, slug].join("/") + suffix;
}
