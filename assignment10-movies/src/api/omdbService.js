// In-memory LRU-style caches for search optimization (avoids redundant backend/OMDb hits)
const searchCache = new Map();
const detailsCache = new Map();

export const clearOmdbCache = () => {
  searchCache.clear();
  detailsCache.clear();
};

/**
 * Search movies/series/episodes via backend OMDb proxy (/api/movies/search)
 */
export const searchMoviesOmdb = async ({
  query,
  page = 1,
  type = '',
  year = '',
  signal
}) => {
  const cleanQuery = (query || '').trim();

  if (!cleanQuery) {
    return { movies: [], totalResults: 0, fromCache: false };
  }

  const cacheKey = `${cleanQuery.toLowerCase()}|${type}|${year}|${page}`;
  if (searchCache.has(cacheKey)) {
    return { ...searchCache.get(cacheKey), fromCache: true };
  }

  const params = new URLSearchParams({
    s: cleanQuery,
    page: String(page)
  });

  if (type) params.set('type', type);
  if (year && /^\d{4}$/.test(year.trim())) params.set('y', year.trim());

  const response = await fetch(`/api/movies/search?${params.toString()}`, {
    signal
  });

  if (!response.ok) {
    let errMsg = `Movie API HTTP Error: ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson?.Error) errMsg = errJson.Error;
    } catch {
      // ignore parse failure
    }
    throw new Error(errMsg);
  }

  const data = await response.json();

  if (data.Response === 'False') {
    throw new Error(data.Error || 'No matching titles found on OMDb.');
  }

  const seen = new Set();
  const uniqueMovies = (data.Search || []).filter((item) => {
    if (!item.imdbID || seen.has(item.imdbID)) return false;
    seen.add(item.imdbID);
    return true;
  });

  const result = {
    movies: uniqueMovies,
    totalResults: Number(data.totalResults || uniqueMovies.length)
  };

  if (searchCache.size > 100) {
    const oldestKey = searchCache.keys().next().value;
    searchCache.delete(oldestKey);
  }
  searchCache.set(cacheKey, result);

  return { ...result, fromCache: false };
};

/**
 * Fetch complete Movie Details & Ratings by IMDb ID via backend OMDb proxy (/api/movies/details)
 */
export const fetchMovieDetailsOmdb = async ({ imdbID, signal }) => {
  if (!imdbID) {
    throw new Error('Missing IMDb ID.');
  }

  if (detailsCache.has(imdbID)) {
    return detailsCache.get(imdbID);
  }

  const params = new URLSearchParams({ i: imdbID });
  const response = await fetch(`/api/movies/details?${params.toString()}`, {
    signal
  });

  if (!response.ok) {
    throw new Error(`Movie Details HTTP Error: ${response.status}`);
  }

  const data = await response.json();

  if (data.Response === 'False') {
    throw new Error(data.Error || 'Unable to load movie details from OMDb.');
  }

  detailsCache.set(imdbID, data);
  return data;
};
