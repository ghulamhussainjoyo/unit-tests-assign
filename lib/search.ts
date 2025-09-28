import type { Item } from "@/shared/types";

/**
 * Searches posts by title and text content
 *
 * @param posts - Array of posts to search through
 * @param searchTerm - The search term to match against
 * @returns Filtered array of posts that match the search term
 */
export function searchPosts(posts: Item[], searchTerm: string): Item[] {
  if (!searchTerm.trim()) {
    return posts;
  }

  const normalizedSearchTerm = searchTerm.toLowerCase().trim();

  return posts.filter((post) => {
    const title = post.title?.toLowerCase() || "";
    const text = post.text?.toLowerCase() || "";

    return (
      title.includes(normalizedSearchTerm) ||
      text.includes(normalizedSearchTerm)
    );
  });
}
