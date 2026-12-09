'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import QuerySync from '@/components/QuerySync';
import { BlogFilters, blogListPath, blogPath, parseBlogPathname, slugify } from '@/lib/urls';
import Header from '@/components/Header';
import CustomerReviews from '@/components/CustomerReviews';
import OurBlog from '@/components/OurBlog';
import Brands from '@/components/Brands';
import Footer from '@/components/Footer';
import styles from './Blog.module.css';

export default function BlogClient({ initialBlogs = [] }: { initialBlogs?: any[] }) {
  const [blogs, setBlogs] = useState<any[]>(initialBlogs);
  const [loading, setLoading] = useState(false);
  const isInitialMount = useRef(true);
  // The URL is the source of truth for the filters and the page number
  const pathname = usePathname();
  const { filters, page: currentPage } = parseBlogPathname(pathname);
  const [queryString, setQueryString] = useState('');
  const query = new URLSearchParams(queryString);
  const selectedCategory = filters.category || null;
  const selectedTag = filters.tag || null;
  const sortOption = query.get('sort') || 'latest';
  const searchQuery = query.get('search') || '';

  const currentFilters: BlogFilters = { category: selectedCategory, tag: selectedTag, sort: sortOption, search: searchQuery };
  const hrefFor = (changes: BlogFilters & { page?: number } = {}) => {
    const { page = 1, ...changed } = changes;
    return blogListPath(page, { ...currentFilters, ...changed });
  };
  const goTo = (changes: BlogFilters & { page?: number }, replace = false) => {
    window.history[replace ? 'replaceState' : 'pushState'](null, '', hrefFor(changes));
  };
  const itemsPerPage = 9;

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      if (initialBlogs.length > 0) return;
    }

    const fetchBlogs = async () => {
      try {
        const res = await fetch('/api/blog');
        const data = await res.json();
        if (data.success) {
          setBlogs(data.blogs);
        }
      } catch (error) {
        console.error("Error fetching blogs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  // Filter blogs
  const filteredBlogs = blogs.filter(post => {
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory
      ? slugify(post.category) === selectedCategory
      : true;

    const matchesTag = selectedTag
      ? (post.tags || '').split(',').some((tag: string) => slugify(tag) === selectedTag)
      : true;

    return matchesSearch && matchesCategory && matchesTag;
  });

  // Sort blogs
  const sortedBlogs = [...filteredBlogs].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    if (sortOption === 'latest') return dateB - dateA;
    if (sortOption === 'oldest') return dateA - dateB;
    return 0;
  });

  // Pagination
  const totalPages = Math.max(Math.ceil(sortedBlogs.length / itemsPerPage), 1);
  const paginatedBlogs = sortedBlogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      goTo({ page });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Plain clicks update the page in place; modified clicks use the link
  const handleLinkClick = (e: React.MouseEvent, action: () => void) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    action();
  };

  const handleCategorySelect = (cat: string) => {
    goTo({ category: cat, tag: null });
  };

  const clearFilters = () => {
    goTo({ category: null, tag: null, search: null });
  };

  return (
    <>
      <Suspense fallback={null}>
        <QuerySync onChange={setQueryString} />
      </Suspense>
      <Header />

      <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Breadcrumb Banner */}
        <section className={styles.breadcrumbBanner}>
          <div className="container">
            <h1 className={styles.breadcrumbTitle}>Blogs</h1>
            <div className={styles.breadcrumbs}>
              <Link href="/" className={styles.breadcrumbLink}>Home</Link>
              <span className={styles.breadcrumbSeparator}>›</span>
              <span>Blogs</span>
            </div>
          </div>
        </section>

        {/* Blog Main Content Section */}
        <section className={styles.blogSection}>
          <div className="container">
            <div className={styles.blogLayout}>

              {/* Sidebar Section */}
              <aside className={styles.sidebar}>
                {/* Search Widget */}
                <div className={styles.searchWrapper}>
                  <input
                    type="text"
                    placeholder="Search"
                    className={styles.searchInput}
                    value={searchQuery}
                    onChange={(e) => goTo({ search: e.target.value }, true)}
                  />
                  <button className={styles.searchBtn} aria-label="Search">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                  </button>
                </div>

                {/* Categories Widget */}
                <div className={styles.widget}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 className={styles.widgetTitle} style={{ margin: 0 }}>Categories</h3>
                    {(selectedCategory || selectedTag || searchQuery) && (
                      <button onClick={clearFilters} style={{ fontSize: '11px', color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Reset All</button>
                    )}
                  </div>
                  <hr className={styles.dashedDivider} />
                  <ul className={styles.widgetList}>
                    {[
                      { key: 'Laptops & Computers', label: 'Laptops & Computers' },
                      { key: "Desktop PC's", label: 'Desktop PCs' },
                      { key: 'Computer Accessories', label: 'Computer Accessories' },
                      { key: 'Keyboard & Mouse', label: 'Keyboard & Mouse' },
                      { key: 'Storage Devices', label: 'Storage Devices' },
                      { key: 'Printers & Scanners', label: 'Printers & Scanners' },
                      { key: 'Security Products', label: 'Security Products' },
                      { key: 'Television', label: 'Television' }
                    ].map(cat => (
                      <li key={cat.key}>
                        <a
                          href={blogListPath(1, { category: cat.key })}
                          onClick={(e) => handleLinkClick(e, () => handleCategorySelect(cat.key))}
                          className={styles.widgetLink}
                          style={{
                            display: 'block',
                            cursor: 'pointer',
                            textAlign: 'left',
                            width: '100%',
                            padding: '4px 0',
                            color: selectedCategory === slugify(cat.key) ? 'var(--primary)' : 'inherit',
                            fontWeight: selectedCategory === slugify(cat.key) ? 600 : 300,
                            fontFamily: 'inherit'
                          }}
                        >
                          {cat.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Social Links Widget */}
                <div className={styles.widget}>
                  <h3 className={styles.widgetTitle}>Social Links</h3>
                  <hr className={styles.dashedDivider} />
                  <ul className={styles.widgetList}>
                    <li><Link href="#facebook" className={styles.widgetLink}>Facebook</Link></li>
                    <li><Link href="#instagram" className={styles.widgetLink}>Instagram</Link></li>
                    <li><Link href="#twitter" className={styles.widgetLink}>Twitter</Link></li>
                    <li><Link href="#youtube" className={styles.widgetLink}>Youtube</Link></li>
                    <li><Link href="#pinterest" className={styles.widgetLink}>Pinterest</Link></li>
                  </ul>
                </div>
              </aside>

              {/* Feed Grid Section */}
              <div className={styles.blogFeed}>
                {/* Header Info */}
                <div className={styles.feedHeader}>
                  <span className={styles.resultsText}>
                    {loading ? 'Loading...' : `Showing ${sortedBlogs.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}-${Math.min(currentPage * itemsPerPage, sortedBlogs.length)} of ${sortedBlogs.length} results`}
                  </span>
                  <select
                    className={styles.sortSelect}
                    value={sortOption}
                    onChange={(e) => goTo({ sort: e.target.value })}
                  >
                    <option value="latest">Latest</option>
                    <option value="oldest">Oldest</option>
                  </select>
                </div>

                {/* 3x3 Post Grid */}
                <div className={styles.postsGrid}>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className={styles.card} style={{ height: '320px', backgroundColor: '#f0f0f0', borderRadius: '12px', animation: 'pulse 1.5s infinite' }} />
                    ))
                  ) : paginatedBlogs.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem 0', color: '#777' }}>
                      <h3>No blog posts matches your query.</h3>
                      <p style={{ marginTop: '0.5rem', fontWeight: 200 }}>Try searching another topic or resetting filters.</p>
                      <button onClick={clearFilters} style={{ marginTop: '1rem', padding: '8px 20px', borderRadius: '20px', border: 'none', backgroundColor: 'var(--primary)', color: '#fff', cursor: 'pointer' }}>Reset Filter</button>
                    </div>
                  ) : (
                    paginatedBlogs.map((post) => {
                      const blogUrl = post.link || blogPath(post);
                      return (
                        <article key={post.id || post._id} className={styles.card}>
                          <Link prefetch={false} href={blogUrl} style={{ display: 'block', width: '100%' }}>
                            <div className={styles.imageWrapper}>
                              <img
                                src={post.image?.includes('ik.imagekit.io') ? `${post.image}${post.image.includes('?') ? '&' : '?'}tr=w-600,f-auto,q-80` : post.image}
                                alt={post.title}
                                title={post.title}
                                width={370}
                                height={264}
                                loading="lazy"
                                decoding="async"
                                className={styles.image}
                                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = 'https://ik.imagekit.io/zp0tch54w/RHST/wmremove-transformed.png';
                                }}
                              />
                              <span className={styles.badge}>{post.tag}</span>
                            </div>
                          </Link>
                          <div className={styles.info}>
                            <h3 className={styles.name} style={{
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              height: '52px'
                            }}>
                              <Link prefetch={false} href={blogUrl} style={{ color: 'inherit', textDecoration: 'none' }}>
                                {post.title}
                              </Link>
                            </h3>
                            <p className={styles.excerpt} style={{
                              display: '-webkit-box',
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              height: '66px'
                            }}>{post.excerpt || 'Read details of this post.'}</p>
                            <Link prefetch={false} href={blogUrl} className={styles.readMore}>
                              Read More
                            </Link>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav className={styles.pagination} aria-label="Pagination">
                    <span className={styles.paginationLabel}>Page</span>
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const pNum = i + 1;
                      return (
                        <a
                          key={pNum}
                          href={hrefFor({ page: pNum })}
                          onClick={(e) => handleLinkClick(e, () => handlePageChange(pNum))}
                          className={`${styles.pageNum} ${currentPage === pNum ? styles.activePage : ''}`}
                          style={{ cursor: 'pointer' }}
                        >
                          {pNum}
                        </a>
                      );
                    })}
                    <a
                      href={currentPage < totalPages ? hrefFor({ page: currentPage + 1 }) : undefined}
                      onClick={(e) => handleLinkClick(e, () => handlePageChange(currentPage + 1))}
                      className={styles.nextBtn}
                      style={{ cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', opacity: currentPage === totalPages ? 0.5 : 1 }}
                    >
                      Next
                    </a>
                  </nav>
                )}
              </div>

            </div>
          </div>
        </section>

        <CustomerReviews />
        <OurBlog />
        <Brands />
      </main>

      <Footer />
    </>
  );
}
