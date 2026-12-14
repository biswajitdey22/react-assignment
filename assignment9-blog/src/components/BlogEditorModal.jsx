import React, { useState, useEffect } from 'react';
import {
  BLOG_CATEGORIES,
  MAX_WORDS,
  countWords,
  trimToWordLimit,
  parseVideoSource
} from '../utils/blogHelpers';

const BlogEditorModal = ({
  isOpen,
  initialBlog,
  isSaving,
  onSave,
  onClose
}) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState(BLOG_CATEGORIES[0]);
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [images, setImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (initialBlog) {
      setTitle(initialBlog.title || '');
      setAuthor(initialBlog.author || '');
      setCategory(initialBlog.category || BLOG_CATEGORIES[0]);
      setTagsInput(Array.isArray(initialBlog.tags) ? initialBlog.tags.join(', ') : '');
      setContent(initialBlog.content || '');
      setImages(Array.isArray(initialBlog.images) ? initialBlog.images : []);
      setVideoUrl(initialBlog.videoUrl || '');
      setImageUrlInput('');
      setValidationError('');
    } else {
      setTitle('');
      setAuthor('');
      setCategory(BLOG_CATEGORIES[0]);
      setTagsInput('');
      setContent('');
      setImages([]);
      setImageUrlInput('');
      setVideoUrl('');
      setValidationError('');
    }
  }, [initialBlog, isOpen]);

  if (!isOpen) return null;

  const wordCount = countWords(content);
  const isOverLimit = wordCount > MAX_WORDS;
  const wordRatioPercent = Math.min(100, Math.round((wordCount / MAX_WORDS) * 100));

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/i.test(trimmed) && !trimmed.startsWith('data:image/')) {
      setValidationError('Please enter a valid http(s) image URL.');
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
    setValidationError('');
  };

  const handleImageFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setValidationError('Selected file must be an image (JPG, PNG, WebP, GIF).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setValidationError('Uploaded image must be under 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) {
        setImages((prev) => [...prev, ev.target.result]);
        setValidationError('');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setValidationError('Blog title is required.');
      return;
    }
    if (!author.trim()) {
      setValidationError('Author name is required.');
      return;
    }
    if (!content.trim()) {
      setValidationError('Blog text content cannot be empty.');
      return;
    }
    if (wordCount > MAX_WORDS) {
      setValidationError(
        `Content exceeds the ${MAX_WORDS}-word maximum (${wordCount} words entered). Please shorten or click "Trim to ${MAX_WORDS} Words".`
      );
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const now = new Date().toISOString();
    const payload = {
      ...(initialBlog ? { id: initialBlog.id } : {}),
      title: title.trim(),
      author: author.trim(),
      category,
      tags: parsedTags,
      content: content.trim(),
      wordCount,
      images,
      videoUrl: videoUrl.trim(),
      createdAt: initialBlog?.createdAt || now,
      updatedAt: now
    };

    onSave(payload, Boolean(initialBlog));
  };

  const parsedVideoPreview = parseVideoSource(videoUrl);

  return (
    <div className="blog-modal-backdrop" role="dialog" aria-modal="true">
      <div className="blog-modal">
        <div className="blog-modal-header">
          <div>
            <h2 className="blog-modal-title">
              {initialBlog ? 'Edit Blog Post' : 'Create New Blog Post'}
            </h2>
            <p className="blog-modal-subtitle">
              Supports rich text (up to {MAX_WORDS} words), images, and embedded/direct videos
            </p>
          </div>
          <button
            type="button"
            className="blog-close-btn"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="blog-editor-form">
          {validationError && (
            <div className="blog-alert error" role="alert">
              {validationError}
            </div>
          )}

          <div className="blog-form-row">
            <div className="blog-field">
              <label htmlFor="blog-title">Blog Title *</label>
              <input
                id="blog-title"
                type="text"
                className="blog-input"
                placeholder="Enter an engaging headline..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={150}
                required
              />
            </div>
          </div>

          <div className="blog-form-grid-3">
            <div className="blog-field">
              <label htmlFor="blog-author">Author Name *</label>
              <input
                id="blog-author"
                type="text"
                className="blog-input"
                placeholder="Your name"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={80}
                required
              />
            </div>

            <div className="blog-field">
              <label htmlFor="blog-category">Category</label>
              <select
                id="blog-category"
                className="blog-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="blog-field">
              <label htmlFor="blog-tags">Keywords / Tags (comma-separated)</label>
              <input
                id="blog-tags"
                type="text"
                className="blog-input"
                placeholder="react, axios, rest-api"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>
          </div>

          {/* Content with strict 1000-word enforcement */}
          <div className="blog-field">
            <div className="blog-word-header">
              <label htmlFor="blog-content">Blog Content * (Max {MAX_WORDS} words)</label>
              <div className="blog-word-status">
                <span
                  className={`blog-word-pill ${
                    isOverLimit
                      ? 'over'
                      : wordCount > 850
                      ? 'near'
                      : 'ok'
                  }`}
                >
                  {wordCount} / {MAX_WORDS} words
                </span>
                {isOverLimit && (
                  <button
                    type="button"
                    className="blog-trim-btn"
                    onClick={() => setContent(trimToWordLimit(content, MAX_WORDS))}
                  >
                    Trim to {MAX_WORDS} Words
                  </button>
                )}
              </div>
            </div>

            <textarea
              id="blog-content"
              rows={9}
              className={`blog-textarea ${isOverLimit ? 'input-error' : ''}`}
              placeholder="Write your article text here. Separate paragraphs with blank lines..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />

            <div className="blog-word-meter">
              <div
                className={`blog-word-meter-fill ${
                  isOverLimit ? 'over' : wordCount > 850 ? 'near' : 'ok'
                }`}
                style={{ width: `${wordRatioPercent}%` }}
              />
            </div>
          </div>

          {/* Multimedia: Images */}
          <div className="blog-media-box">
            <div className="blog-media-head">
              <strong>Images (Optional)</strong>
              <span>Paste an Image URL or upload from device</span>
            </div>

            <div className="blog-image-adder">
              <input
                type="url"
                className="blog-input"
                placeholder="https://example.com/photo.jpg"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
              />
              <button
                type="button"
                className="blog-btn secondary"
                onClick={handleAddImageUrl}
              >
                + Add URL
              </button>
              <label className="blog-btn secondary upload-label">
                Upload Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileUpload}
                  hidden
                />
              </label>
            </div>

            {images.length > 0 && (
              <div className="blog-image-preview-list">
                {images.map((imgSrc, idx) => (
                  <div key={idx} className="blog-thumb-item">
                    <img src={imgSrc} alt={`Attachment ${idx + 1}`} />
                    <button
                      type="button"
                      className="blog-thumb-remove"
                      onClick={() => handleRemoveImage(idx)}
                      title="Remove image"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Multimedia: Video */}
          <div className="blog-media-box">
            <div className="blog-media-head">
              <strong>Video (Optional)</strong>
              <span>Supports YouTube URL, Vimeo URL, or direct .mp4/.webm video link</span>
            </div>

            <input
              type="url"
              className="blog-input"
              placeholder="https://www.youtube.com/watch?v=... or https://example.com/clip.mp4"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />

            {parsedVideoPreview && (
              <div className="blog-video-preview">
                {parsedVideoPreview.kind === 'embed' ? (
                  <iframe
                    src={parsedVideoPreview.src}
                    title="Video preview"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video src={parsedVideoPreview.src} controls preload="metadata" />
                )}
              </div>
            )}
          </div>

          <div className="blog-modal-footer">
            <button
              type="button"
              className="blog-btn secondary"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="blog-btn primary"
              disabled={isSaving || isOverLimit}
            >
              {isSaving
                ? 'Saving to JSON Server...'
                : initialBlog
                ? 'Update Blog Post'
                : 'Publish Blog Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BlogEditorModal;
