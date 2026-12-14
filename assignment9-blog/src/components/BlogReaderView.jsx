import React from 'react';
import {
  countWords,
  estimateReadMinutes,
  formatDateTime,
  parseVideoSource
} from '../utils/blogHelpers';

const BlogReaderView = ({ blog, onBack, onEdit, onDelete }) => {
  if (!blog) return null;

  const words = blog.wordCount ?? countWords(blog.content);
  const readTime = estimateReadMinutes(words);
  const images = Array.isArray(blog.images) ? blog.images : [];
  const parsedVideo = parseVideoSource(blog.videoUrl);
  const paragraphs = (blog.content || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="blog-reader">
      <div className="blog-reader-topbar">
        <button type="button" className="blog-btn secondary" onClick={onBack}>
          ← Back to All Blogs
        </button>

        <div className="blog-reader-actions">
          <button
            type="button"
            className="blog-btn secondary"
            onClick={() => onEdit(blog)}
          >
            Edit Post
          </button>
          <button
            type="button"
            className="blog-btn danger"
            onClick={() => onDelete(blog)}
          >
            Delete Post
          </button>
        </div>
      </div>

      <header className="blog-reader-header">
        <div className="blog-reader-badges">
          <span className="blog-category-badge">{blog.category || 'General'}</span>
          <span className="blog-read-meta">
            {words} words • {readTime} min read
          </span>
        </div>

        <h1 className="blog-reader-title">{blog.title}</h1>

        <div className="blog-reader-byline">
          <span className="blog-author-avatar large">
            {(blog.author || 'A').charAt(0).toUpperCase()}
          </span>
          <div>
            <div className="blog-author-name">{blog.author}</div>
            <div className="blog-date">
              Published {formatDateTime(blog.createdAt)}
              {blog.updatedAt && blog.updatedAt !== blog.createdAt
                ? ` • Edited ${formatDateTime(blog.updatedAt)}`
                : ''}
            </div>
          </div>
        </div>

        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="blog-tag-list">
            {blog.tags.map((tag) => (
              <span key={tag} className="blog-tag">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Featured Image */}
      {images.length > 0 && (
        <figure className="blog-reader-hero">
          <img src={images[0]} alt={blog.title} />
        </figure>
      )}

      {/* Video Player / Embed */}
      {parsedVideo && (
        <section className="blog-reader-video">
          <div className="blog-section-label">Attached Video</div>
          <div className="blog-video-frame">
            {parsedVideo.kind === 'embed' ? (
              <iframe
                src={parsedVideo.src}
                title={blog.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video src={parsedVideo.src} controls preload="metadata" />
            )}
          </div>
        </section>
      )}

      {/* Article Body */}
      <section className="blog-reader-content">
        {paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </section>

      {/* Additional Images Gallery */}
      {images.length > 1 && (
        <section className="blog-reader-gallery">
          <div className="blog-section-label">Image Gallery</div>
          <div className="blog-gallery-grid">
            {images.slice(1).map((imgSrc, idx) => (
              <figure key={idx} className="blog-gallery-item">
                <img src={imgSrc} alt={`${blog.title} gallery ${idx + 2}`} />
              </figure>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};

export default BlogReaderView;
