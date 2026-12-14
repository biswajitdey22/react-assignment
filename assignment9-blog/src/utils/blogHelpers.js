export const MAX_WORDS = 1000;

export const BLOG_CATEGORIES = [
  'Technology',
  'Programming',
  'Science & Research',
  'Education',
  'Design & UX',
  'Sports',
  'Lifestyle',
  'General'
];

export const countWords = (text) => {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
};

export const trimToWordLimit = (text, maxWords = MAX_WORDS) => {
  if (!text || !text.trim()) return '';
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(' ');
};

export const estimateReadMinutes = (wordCount) => {
  if (!wordCount || wordCount <= 0) return 1;
  return Math.max(1, Math.ceil(wordCount / 200));
};

export const formatDateTime = (isoString) => {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return isoString;
  }
};

/**
 * Parses video URL into either an embed iframe source (YouTube / Vimeo) or direct HTML5 video URL
 */
export const parseVideoSource = (url) => {
  if (!url || !url.trim()) return null;
  const trimmed = url.trim();

  if (trimmed.startsWith('data:video/')) {
    return { kind: 'direct', src: trimmed };
  }

  // YouTube watch?v=, youtu.be/, youtube.com/embed/, youtube.com/shorts/
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      kind: 'embed',
      src: `https://www.youtube.com/embed/${ytMatch[1]}`
    };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      kind: 'embed',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`
    };
  }

  return { kind: 'direct', src: trimmed };
};
