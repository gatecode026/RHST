import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import BlogClient from './BlogClient';
import { getCanonicalUrl } from '@/lib/seo';
import { getInitialBlogsData } from '@/lib/serverData';
import { BLOG_FILTER_KEYS, blogListPath, parseListingSegments, slugify } from '@/lib/urls';

// /blog/category/<category>/page/2, /blog/tag/<tag>, /blog/page/2
async function resolve(segments: string[]) {
  const route = parseListingSegments(segments, BLOG_FILTER_KEYS, false);
  if (!route) return null;

  const { category, tag } = route.filters;
  const blogs = await getInitialBlogsData();
  const matches = blogs.filter((blog: any) =>
    (!category || slugify(blog.category) === category) &&
    (!tag || String(blog.tags || '').split(',').some((t) => slugify(t) === tag))
  );

  return { ...route, category, tag, blogs, count: matches.length };
}

export async function getBlogListMetadata(segments: string[]): Promise<Metadata> {
  const route = await resolve(segments);
  if (!route) return {};

  const label = (route.category || route.tag || '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const pageSuffix = route.page > 1 ? ` - Page ${route.page}` : '';

  return {
    title: `${label ? `${label} Articles` : 'Tech Blog & Insights'}${pageSuffix} | VALNQIX Blog`,
    description: `${label ? `${label} articles` : 'Tech news, hardware reviews, and guides'} from the VALNQIX Blog.${pageSuffix}`,
    alternates: {
      canonical: getCanonicalUrl(blogListPath(route.page, { category: route.category, tag: route.tag })),
    },
    // Empty listings stay out of search results
    ...(route.count === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function BlogListRoute({ segments }: { segments: string[] }) {
  const route = await resolve(segments);
  if (!route || (route.page > 1 && route.page > Math.ceil(route.count / 9))) notFound();
  if (route.hasPageSegment && route.page === 1) {
    permanentRedirect(blogListPath(1, { category: route.category, tag: route.tag }));
  }

  return <BlogClient initialBlogs={route.blogs} />;
}
