'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import QuerySync from '@/components/QuerySync';
import { SUPPLIER_CATEGORIES, SUPPLIER_STATES, SupplierFilters, findCategoryName, parseSupplierPathname, productListPath, supplierListPath } from '@/lib/urls';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import EnquiryModal, { EnquiryProduct } from '@/components/EnquiryModal';
import styles from './Suppliers.module.css';

interface Seller {
  id: string;
  name: string;
  mainCategory: string;
  location: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  memberSince: string;
  gstNumber: string;
  responseTime: string;
  responseRate: string;
  natureOfBusiness: string;
  contactPerson: string;
  phone: string;
  email: string;
  trustScore: string;
  status: string;
}

const TOP_CATEGORIES = ['All', ...SUPPLIER_CATEGORIES];

interface SuppliersClientProps {
  initialSellers?: Seller[];
  initialTotal?: number;
  initialTotalPages?: number;
  initialCategory?: string;
  initialPage?: number;
  initialState?: string;
}

function SuppliersCatalogContent({
  initialSellers = [],
  initialTotal = 0,
  initialTotalPages = 1,
  initialCategory = 'All',
  initialPage = 1,
  initialState = 'All'
}: SuppliersClientProps) {
  // The URL is the source of truth for every filter and the page number
  const pathname = usePathname();
  const { categorySlug, filters, page: currentPage } = parseSupplierPathname(pathname);
  const [queryString, setQueryString] = useState('');
  const query = new URLSearchParams(queryString);
  const activeCategory = categorySlug
    ? findCategoryName(categorySlug, SUPPLIER_CATEGORIES) || categorySlug
    : 'All';
  const activeState = filters.state
    ? findCategoryName(filters.state, SUPPLIER_STATES) || 'All'
    : 'All';
  const activeSort = query.get('sort') || 'rating';
  const searchQuery = query.get('q') || '';

  const currentFilters: SupplierFilters = { state: activeState, sort: activeSort, q: searchQuery };

  // URL for the current view with some filters changed. Changing a filter returns to page 1.
  const hrefFor = (changes: SupplierFilters & { category?: string; page?: number } = {}) => {
    const { category = activeCategory, page = 1, ...changed } = changes;
    return supplierListPath(category, page, { ...currentFilters, ...changed });
  };

  // Update the URL without remounting the page
  const goTo = (changes: SupplierFilters & { category?: string; page?: number }) => {
    const url = hrefFor(changes);
    if (url !== window.location.pathname + window.location.search) {
      window.history.pushState(null, '', url);
    }
  };

  const [sellers, setSellers] = useState<Seller[]>(initialSellers);
  const [total, setTotal] = useState(initialTotal || initialSellers.length);
  const [totalPages, setTotalPages] = useState(initialTotalPages || Math.max(1, Math.ceil((initialTotal || initialSellers.length) / 24)));
  const [loading, setLoading] = useState(false);
  const isInitialMount = useRef(true);

  const [typedSearch, setTypedSearch] = useState('');

  // Enquiry modal
  const [selectedSellerForEnquiry, setSelectedSellerForEnquiry] = useState<EnquiryProduct | null>(null);

  // Keep the search box in step with the URL (reload, back and forward)
  useEffect(() => {
    setTypedSearch(searchQuery);
  }, [searchQuery]);

  // Fetch sellers when filters change
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      const hasFilter = activeCategory !== initialCategory ||
        activeState !== initialState ||
        (activeSort && activeSort !== 'rating') ||
        searchQuery.trim() ||
        currentPage !== initialPage;

      if (!hasFilter && initialSellers.length > 0) {
        return;
      }
    }

    let isCancelled = false;
    const fetchSellers = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('page', String(currentPage));
        params.set('limit', '24');
        if (activeCategory && activeCategory !== 'All') params.set('category', activeCategory);
        if (activeState && activeState !== 'All') params.set('state', activeState);
        if (activeSort) params.set('sort', activeSort);
        if (searchQuery.trim()) params.set('search', searchQuery.trim());

        const res = await fetch(`/api/sellers?${params.toString()}`);
        const data = await res.json();

        if (!isCancelled && data.success) {
          setSellers(data.sellers || []);
          if (data.pagination) {
            setTotal(data.pagination.total);
            setTotalPages(data.pagination.totalPages);
          } else {
            setTotal((data.sellers || []).length);
            setTotalPages(1);
          }
        }
      } catch (err) {
        if (!isCancelled) console.error('Failed to load suppliers:', err);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };

    fetchSellers();
    return () => {
      isCancelled = true;
    };
  }, [currentPage, activeCategory, activeState, activeSort, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    goTo({ q: typedSearch.trim() });
  };

  const handleCategorySelect = (cat: string) => {
    goTo({ category: cat });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    goTo({ page: newPage });
    window.scrollTo({ top: 340, behavior: 'smooth' });
  };

  const handlePageClick = (e: React.MouseEvent, page: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    handlePageChange(page);
  };

  const renderPageControl = (page: number, text: string, label: string, disabled: boolean) =>
    disabled ? (
      <button className={styles.pageBtn} disabled aria-label={label}>{text}</button>
    ) : (
      <a href={hrefFor({ page })} className={styles.pageBtn} aria-label={label} onClick={(e) => handlePageClick(e, page)}>
        {text}
      </a>
    );

  const renderPaginationButtons = () => {
    const buttons: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i++) buttons.push(i);
    } else {
      buttons.push(1);
      if (currentPage > 3) buttons.push('...');

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) buttons.push(i);

      if (currentPage < totalPages - 2) buttons.push('...');
      buttons.push(totalPages);
    }

    return buttons;
  };

  return (
    <div className={styles.pageContainer}>
      <Suspense fallback={null}>
        <QuerySync onChange={setQueryString} />
      </Suspense>
      <Header />

      {/* Hero Banner */}
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            <span>Verified IndiaMART B2B Directory</span>
          </div>
          {/* The page's only H1, naming the category and state being browsed */}
          <h1 className={styles.heroTitle}>
            {activeCategory === 'All' && activeState === 'All'
              ? 'Verified Suppliers & Manufacturers Across India'
              : `Verified ${activeCategory === 'All' ? '' : `${activeCategory.replace(/['’]/g, '')} `}Suppliers in ${activeState === 'All' ? 'India' : activeState}`}
          </h1>
          <p className={styles.heroSubtitle}>
            Connect directly with 1,000+ verified distributors, OEM manufacturers & authorized stockists with GST verification, TrustSEAL accreditation, and lowest wholesale price quotes.
          </p>

          <form onSubmit={handleSearchSubmit} className={styles.searchBoxWrapper}>
            <input
              type="text"
              placeholder="Search by supplier name, city, category, or GST number..."
              value={typedSearch}
              onChange={(e) => setTypedSearch(e.target.value)}
              className={styles.searchInput}
            />
            <button type="submit" className={styles.searchButton}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span>Search</span>
            </button>
          </form>
        </div>
      </section>

      {/* Main Content */}
      <main className={styles.contentSection}>
        {/* Filter Controls Bar */}
        <div className={styles.filterBar}>
          <div className={styles.statsText}>
            {loading ? (
              <span>Loading verified suppliers...</span>
            ) : (
              <span>
                Showing <strong>{sellers.length > 0 ? (currentPage - 1) * 24 + 1 : 0}–{Math.min(currentPage * 24, total)}</strong> of <strong>{total.toLocaleString('en-IN')}</strong> verified suppliers
              </span>
            )}
          </div>

          <div className={styles.filterControls}>
            {/* State Filter */}
            <select
              value={activeState}
              onChange={(e) => {
                goTo({ state: e.target.value });
              }}
              className={styles.selectInput}
              aria-label="Filter by state"
            >
              <option value="All">All Locations & States</option>
              {SUPPLIER_STATES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>

            {/* Sort Filter */}
            <select
              value={activeSort}
              onChange={(e) => {
                goTo({ sort: e.target.value });
              }}
              className={styles.selectInput}
              aria-label="Sort suppliers"
            >
              <option value="rating">Highest Rated</option>
              <option value="reviews">Most Reviews</option>
              <option value="name">Supplier Name (A-Z)</option>
              <option value="memberSince">Member Since (Oldest)</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className={styles.categoryPills}>
          {TOP_CATEGORIES.map((cat) => (
            <a
              key={cat}
              href={hrefFor({ category: cat })}
              className={`${styles.pill} ${activeCategory === cat ? styles.activePill : ''}`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                handleCategorySelect(cat);
              }}
            >
              {cat === 'All' ? 'All Categories (1,000+)' : cat}
            </a>
          ))}
        </div>

        {/* Suppliers Grid */}
        {loading ? (
          <div className={styles.loadingPlaceholder}>
            <p>Fetching verified supplier records...</p>
          </div>
        ) : sellers.length === 0 ? (
          <div className={styles.emptyState}>
            <h3 className={styles.emptyStateTitle}>No suppliers matched your search</h3>
            <p>Try searching for a different company name, city, or reset your filters.</p>
            <button
              onClick={() => {
                setTypedSearch('');
                goTo({ category: 'All', state: null, q: null });
              }}
              className={styles.resetBtn}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className={styles.grid}>
            {sellers.map((s) => (
              <div key={s.id} className={styles.card}>
                <div>
                  <div className={styles.cardTop}>
                    <div className={styles.verifiedPill}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                      </svg>
                      <span>{s.trustScore || 'Verified TrustSEAL'}</span>
                    </div>

                    <div className={styles.ratingBadge}>
                      <span>⭐</span>
                      <span>{s.rating.toFixed(1)}</span>
                      <span style={{ color: '#a16207', fontWeight: 400 }}>({s.reviewCount})</span>
                    </div>
                  </div>

                  <h3 className={styles.supplierName}>{s.name}</h3>

                  <div className={styles.locationRow}>
                    <span>📍</span>
                    <span>{s.location}</span>
                  </div>

                  <div className={styles.metaRow}>
                    <span className={styles.metaTag}>🏷️ {s.mainCategory}</span>
                    {s.gstNumber && (
                      <span className={styles.gstTag}>GST: {s.gstNumber}</span>
                    )}
                  </div>

                  <div className={styles.businessDetails}>
                    <div className={styles.businessItem}>
                      <span className={styles.businessLabel}>Nature of Business</span>
                      <span className={styles.businessValue} title={s.natureOfBusiness}>
                        {s.natureOfBusiness}
                      </span>
                    </div>
                    <div className={styles.businessItem}>
                      <span className={styles.businessLabel}>Response Time</span>
                      <span className={styles.businessValue}>
                        ⚡ {s.responseTime} ({s.responseRate})
                      </span>
                    </div>
                    <div className={styles.businessItem}>
                      <span className={styles.businessLabel}>Contact Person</span>
                      <span className={styles.businessValue}>{s.contactPerson}</span>
                    </div>
                    <div className={styles.businessItem}>
                      <span className={styles.businessLabel}>Member Since</span>
                      <span className={styles.businessValue}>🗓️ {s.memberSince}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className={styles.cardActions}>
                    <Link
                      href={productListPath(null, 1, { supplier: s.name })}
                      className={styles.viewProductsBtn}
                    >
                      <span>View Products</span>
                      <span>→</span>
                    </Link>

                    <button
                      onClick={() => {
                        setSelectedSellerForEnquiry({
                          name: `Wholesale Quotation from ${s.name}`,
                          sellerName: s.name,
                          sellerLocation: s.location,
                          sellerVerified: s.verified
                        });
                      }}
                      className={styles.enquiryBtn}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                      </svg>
                      <span>Send Enquiry</span>
                    </button>
                  </div>

                  <div className={styles.contactBar}>
                    <span>📞 {s.phone}</span>
                    <a href={`tel:${s.phone}`} className={styles.phoneLink}>
                      Call Supplier
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {!loading && totalPages > 1 && (
          <div className={styles.paginationWrapper}>
            {renderPageControl(currentPage - 1, '← Prev', 'Previous Page', currentPage === 1)}

            {renderPaginationButtons().map((p, idx) => {
              if (p === '...') {
                return (
                  <span key={`dots-${idx}`} style={{ padding: '0 6px', color: '#94a3b8' }}>
                    ...
                  </span>
                );
              }
              const pageNum = p as number;
              return (
                <a
                  key={pageNum}
                  href={hrefFor({ page: pageNum })}
                  onClick={(e) => handlePageClick(e, pageNum)}
                  className={`${styles.pageBtn} ${currentPage === pageNum ? styles.activePageBtn : ''}`}
                  aria-current={currentPage === pageNum ? 'page' : undefined}
                >
                  {pageNum}
                </a>
              );
            })}

            {renderPageControl(currentPage + 1, 'Next →', 'Next Page', currentPage >= totalPages)}
          </div>
        )}
      </main>

      <Footer />

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={!!selectedSellerForEnquiry}
        onClose={() => setSelectedSellerForEnquiry(null)}
        product={selectedSellerForEnquiry}
      />
    </div>
  );
}

export default function SuppliersClient(props: SuppliersClientProps) {
  return <SuppliersCatalogContent {...props} />;
}
