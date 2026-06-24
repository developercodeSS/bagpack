import { Request, Response } from 'express';
import prisma from '../services/db.js';

function formatBlogPost(blog: any) {
  try {
    return {
      ...blog,
      content: JSON.parse(blog.content),
    };
  } catch (error) {
    return blog;
  }
}

export async function getAllBlogs(req: Request, res: Response) {
  try {
    const dbBlogs = await prisma.blogPost.findMany({
      orderBy: { publishedAt: 'desc' },
    });

    const formattedBlogs = dbBlogs.map(formatBlogPost);
    return res.status(200).json(formattedBlogs);
  } catch (error) {
    console.error('Fetch blogs error:', error);
    return res.status(500).json({ error: 'An error occurred fetching blog articles.' });
  }
}

export async function getBlogByIdOrSlug(req: Request, res: Response) {
  const { idOrSlug } = req.params;

  try {
    // Try to find by UUID or unique text Slug
    const blog = await prisma.blogPost.findFirst({
      where: {
        OR: [
          { id: idOrSlug },
          { slug: idOrSlug },
        ],
      },
    });

    if (!blog) {
      return res.status(404).json({ error: 'Blog post not found.' });
    }

    return res.status(200).json(formatBlogPost(blog));
  } catch (error) {
    console.error('Fetch blog detail error:', error);
    return res.status(500).json({ error: 'An error occurred fetching the blog article details.' });
  }
}
