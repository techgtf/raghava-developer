import { BlogsApiResponse } from "../types/Blogs";
import { apiGet } from "./apiGet";

export async function getLatestBlogs(limitCount: number = 4) {
  const recentBlogsList = await apiGet<BlogsApiResponse>(`website/blogs`, {
    params: {
      limit: limitCount,
    },
  });
  return recentBlogsList;
}
