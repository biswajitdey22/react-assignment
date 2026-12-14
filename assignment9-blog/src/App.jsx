import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  API_BASE_URL,
  fetchAllBlogs,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost
} from './api/blogApi';
import { BLOG_CATEGORIES } from './utils/blogHelpers';
import BlogCard from './components/BlogCard';
import BlogEditorModal from './components/BlogEditorModal';
import BlogReaderView from './components/BlogReaderView';

const App = () => {
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [apiError, setApiError] = useState('');

  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const [activeBlog, setActiveBlog] = useState(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [toast, setToast] = useState(null);

  const triggerToast = (message, variant = 'info') => {
    setToast({ message, variant });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3400);
  };

  const loadBlogs = useCallback(async () => {
    setIsLoading(true);
    setApiError('');
    try {
      const data = await fetchAllBlogs();
      setBlogs(data);
    } catch (err) {
      setApiError(err.message || 'Unable to fetch blog posts from JSON Server.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBlogs();
  }, [loadBlogs]);

  const filteredBlogs = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    return blogs.filter((blog) => {
      const matchesCategory =
        selectedCategory === 'ALL' || blog.category === selectedCategory;
      if (!kw) return matchesCategory;

      const inTitle = blog.title?.toLowerCase().includes(kw);
      const inContent = blog.content?.toLowerCase().includes(kw);
      const inAuthor = blog.author?.toLowerCase().includes(kw);
      const inCategory = blog.category?.toLowerCase().includes(kw);
      const inTags =
        Array.isArray(blog.tags) &&
        blog.tags.some((tag) => tag.toLowerCase().includes(kw));

      return (
        matchesCategory && (inTitle || inContent || inAuthor || inCategory || inTags)
      );
    });
  }, [blogs, searchKeyword, selectedCategory]);

  const handleOpenCreate = () => {
    setEditingBlog(null);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (blog) => {
    setEditingBlog(blog);
    setIsEditorOpen(true);
  };

  const handleSaveBlog = async (payload, isEdit) => {
    setIsMutating(true);
    setApiError('');
    try {
      if (isEdit && payload.id !== undefined) {
        const updated = await updateBlogPost(payload.id, payload);
        setBlogs((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        if (activeBlog && activeBlog.id === updated.id) {
          setActiveBlog(updated);
        }
        triggerToast(`Updated "${updated.title}"`, 'info');
      } else {
        const created = await createBlogPost(payload);
        setBlogs((prev) => [created, ...prev]);
        triggerToast(`Published "${created.title}"`, 'success');
      }
      setIsEditorOpen(false);
      setEditingBlog(null);
    } catch (err) {
      setApiError(err.message || 'API request failed while saving blog post.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteBlog = async (blog) => {
    if (!window.confirm(`Permanently delete "${blog.title}" from JSON Server?`)) {
      return;
    }
    setIsMutating(true);
    setApiError('');
    try {
      await deleteBlogPost(blog.id);
      setBlogs((prev) => prev.filter((item) => item.id !== blog.id));
      if (activeBlog && activeBlog.id === blog.id) {
        setActiveBlog(null);
      }
      triggerToast(`Deleted "${blog.title}"`, 'danger');
    } catch (err) {
      setApiError(err.message || 'API request failed while deleting blog post.');
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <div className="blog-app">
      {toast && (
        <aside className={`blog-toast ${toast.variant}`} role="status">
          {toast.message}
        </aside>
      )}

      <header className="blog-navbar">
        <div className="blog-navbar-inner">
          <div
            className="blog-brand"
            onClick={() => setActiveBlog(null)}
            role="button"
            tabIndex={0}
          >
            <span className="blog-brand-logo">ChroniclePress</span>
            <span className="blog-brand-tag">Assignment 9 • Axios & JSON Server CRUD</span>
          </div>

          <div className="blog-nav-right">
            <span className="blog-endpoint-pill">REST: {API_BASE_URL}/blogs</span>
            <button
              type="button"
              className="blog-btn primary"
              onClick={handleOpenCreate}
            >
              + Write Blog
            </button>
          </div>
        </div>
      </header>

      <main className="blog-container">
        {/* Global API Error Banner */}
        {apiError && (
          <div className="blog-error-panel" role="alert">
            <div className="blog-error-text">
              <strong>REST API Request Failed</strong>
              <p>{apiError}</p>
            </div>
            <button
              type="button"
              className="blog-btn secondary"
              onClick={loadBlogs}
            >
              Retry Connection
            </button>
          </div>
        )}

        {activeBlog ? (
          <BlogReaderView
            blog={activeBlog}
            onBack={() => setActiveBlog(null)}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteBlog}
          />
        ) : (
          <>
            {/* Search & Category Filter Bar */}
            <section className="blog-hero-toolbar">
              <div>
                <h1 className="blog-page-title">Published Articles & Multimedia Posts</h1>
                <p className="blog-page-subtitle">
                  Create, read, update, and delete rich blog posts (text up to 1000 words,
                  images, and videos) backed by JSON Server.
                </p>
              </div>

              <div className="blog-filter-bar">
                <div className="blog-search-box">
                  <input
                    type="text"
                    className="blog-input"
                    placeholder="Search blogs by keyword, title, author, or #tag..."
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    aria-label="Search blog on a keyword"
                  />
                  {searchKeyword && (
                    <button
                      type="button"
                      className="blog-clear-search"
                      onClick={() => setSearchKeyword('')}
                    >
                      Clear
                    </button>
                  )}
                </div>

                <select
                  className="blog-select category-filter"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Filter blogs by category"
                >
                  <option value="ALL">All Categories</option>
                  {BLOG_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="blog-btn secondary"
                  onClick={loadBlogs}
                  disabled={isLoading}
                >
                  Refresh
                </button>
              </div>
            </section>

            {/* 1. Loading Indicator while fetching data */}
            {isLoading && (
              <div className="blog-status-card" role="status">
                <div className="blog-spinner" />
                <h3>Fetching blog posts from JSON Server...</h3>
                <p>Connecting to {API_BASE_URL}/blogs via Axios</p>
              </div>
            )}

            {/* 2. Appropriate message when no blogs are available */}
            {!isLoading && !apiError && blogs.length === 0 && (
              <div className="blog-status-card empty">
                <span className="blog-empty-pill">No Blogs Available</span>
                <h3>No blog posts have been published yet</h3>
                <p>
                  Your JSON Server <code>blogs</code> collection in <code>db.json</code> is
                  currently empty. Click below to write your first post with text, images,
                  or video.
                </p>
                <button
                  type="button"
                  className="blog-btn primary"
                  onClick={handleOpenCreate}
                >
                  + Create Your First Blog Post
                </button>
              </div>
            )}

            {/* Empty Search Result Message */}
            {!isLoading && !apiError && blogs.length > 0 && filteredBlogs.length === 0 && (
              <div className="blog-status-card empty">
                <span className="blog-empty-pill">0 Keyword Matches</span>
                <h3>No blogs matched &ldquo;{searchKeyword}&rdquo;</h3>
                <p>Try searching for another keyword or switching to All Categories.</p>
                <button
                  type="button"
                  className="blog-btn secondary"
                  onClick={() => {
                    setSearchKeyword('');
                    setSelectedCategory('ALL');
                  }}
                >
                  Reset Search
                </button>
              </div>
            )}

            {/* Blog Grid */}
            {!isLoading && filteredBlogs.length > 0 && (
              <section className="blog-grid">
                {filteredBlogs.map((blog) => (
                  <BlogCard
                    key={blog.id}
                    blog={blog}
                    onView={setActiveBlog}
                    onEdit={handleOpenEdit}
                    onDelete={handleDeleteBlog}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </main>

      <BlogEditorModal
        isOpen={isEditorOpen}
        initialBlog={editingBlog}
        isSaving={isMutating}
        onSave={handleSaveBlog}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingBlog(null);
        }}
      />

      <footer className="blog-footer">
        <div className="blog-footer-inner">
          <span>ChroniclePress • Assignment 9 CRUD REST Application</span>
          <span>Axios • JSON Server (db.json) • 1000-Word Limit Enforced</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
