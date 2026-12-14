import React from 'react';
import {
  countWords,
  estimateReadMinutes,
  formatDateTime
} from '../utils/blogHelpers';

const BlogCard = ({ blog, onView, onEdit, onDelete }) => {
  const words = blog.wordCount ?? countWords(blog.content);
  const readTime = estimateReadMinutes(words);
  const coverImage = Array.isArray(blog.images) && blog.images.length > 0 ? blog.images[0] : null;
  const hasVideo = Boolean(blog.videoUrl && blog.videoUrl.trim());

  const excerpt =
    blog.content && blog.content.length > 200
      ? `${blog.content.slice(0, 200).trim()}...`
      : blog.content;

  return (
    <article className="blog-card">
      {coverImage && (
        <div className="blog-card-media" onClick={() => onView(blog)}>
          <img src={coverImage} alt={blog.title} loading="lazy" />
          <div className="blog-media-badges">
            {blog.images.length > 1 && (
              <span className="blog-media-pill">{blog.images.length} Images</span>
            )}
            {hasVideo && <span className="blog-media-pill video">Video Included</span>}
          </div>
        </div>
      )}

      <div className="blog-card-body">
        <div className="blog-card-meta-top">
          <span className="blog-category-badge">{blog.category || 'General'}</span>
          {!coverImage && hasVideo && (
            <span className="blog-media-pill video">Video Included</span>
          )}
          <span className="blog-read-meta">
            {words} words • {readTime} min read
          </span>
        </div>

        <h3 className="blog-card-title" onClick={() => onView(blog)}>
          {blog.title}
        </h3>

        <p className="blog-card-excerpt">{excerpt}</p>

        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="blog-tag-list">
            {blog.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="blog-tag">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="blog-card-footer">
          <div className="blog-author-info">
            <span className="blog-author-avatar">
              {(blog.author || 'A').charAt(0).toUpperCase()}
            </span>
            <div>
              <div className="blog-author-name">{blog.author}</div>
              <div className="blog-date">{formatDateTime(blog.createdAt)}</div>
            </div>
          </div>

          <div className="blog-card-actions">
            <button
              type="button"
              className="blog-action-btn view"
              onClick={() => onView(blog)}
            >
              Read
            </button>
            <button
              type="button"
              className="blog-action-btn edit"
              onClick={() => onEdit(blog)}
            >
              Edit
            </button>
            <button
              type="button"
              className="blog-action-btn delete"
              onClick={() => onDelete(blog)}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;
