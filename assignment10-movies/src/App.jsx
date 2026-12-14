import React, { useState, useEffect, useMemo } from 'react';
import { useDebounce } from './hooks/useDebounce';
import {
  searchMoviesOmdb,
  fetchMovieDetailsOmdb
} from './api/omdbService';
import MovieCard from './components/MovieCard';
import PaginationBar from './components/PaginationBar';
import MovieDetailsModal from './components/MovieDetailsModal';
import FavoritesPanel from './components/FavoritesPanel';

const FAVORITES_STORAGE_KEY = 'cinescope_favorites_v1';

const App = () => {
  // Search & filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [contentType, setContentType] = useState('');
  const [releaseYear, setReleaseYear] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState('search'); // 'search' | 'favorites'

  // Debounced search query for search optimization
  const debouncedSearchTerm = useDebounce(searchTerm, 450);
  const debouncedYear = useDebounce(releaseYear, 450);

  // OMDb search results state
  const [movies, setMovies] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [servedFromCache, setServedFromCache] = useState(false);

  // Selected Movie Details Modal state
  const [selectedImdbId, setSelectedImdbId] = useState(null);
  const [movieDetails, setMovieDetails] = useState(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  // Favorites state persisted in localStorage (starts empty - no fake data)
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState(null);

  const showToast = (message, variant = 'info') => {
    setToast({ message, variant });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3000);
  };

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch (e) {
      console.error('Failed to persist favorites:', e);
    }
  }, [favorites]);

  const favoriteIdsSet = useMemo(
    () => new Set(favorites.map((f) => f.imdbID)),
    [favorites]
  );

  // Reset pagination to page 1 whenever debounced search query or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, contentType, debouncedYear]);

  // Execute OMDb Search via backend proxy whenever debounced query, filters, or page changes
  useEffect(() => {
    const trimmedQuery = debouncedSearchTerm.trim();
    if (!trimmedQuery) {
      setMovies([]);
      setTotalResults(0);
      setSearchError('');
      setServedFromCache(false);
      return undefined;
    }

    if (trimmedQuery.length < 2) {
      setMovies([]);
      setTotalResults(0);
      setSearchError('Enter at least 2 characters to search movies.');
      return undefined;
    }

    const controller = new AbortController();
    let isActive = true;

    const runSearch = async () => {
      setIsSearching(true);
      setSearchError('');
      try {
        const res = await searchMoviesOmdb({
          query: trimmedQuery,
          page: currentPage,
          type: contentType,
          year: debouncedYear,
          signal: controller.signal
        });

        if (!isActive) return;
        setMovies(res.movies);
        setTotalResults(res.totalResults);
        setServedFromCache(Boolean(res.fromCache));
      } catch (err) {
        if (err.name === 'AbortError' || !isActive) return;
        setMovies([]);
        setTotalResults(0);
        setSearchError(err.message || 'Failed to fetch search results.');
      } finally {
        if (isActive) {
          setIsSearching(false);
        }
      }
    };

    runSearch();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [debouncedSearchTerm, contentType, debouncedYear, currentPage]);

  // Fetch full Movie Details via backend proxy when a movie card or favorite is selected
  useEffect(() => {
    if (!selectedImdbId) {
      setMovieDetails(null);
      setDetailsError('');
      return undefined;
    }

    const controller = new AbortController();
    let isActive = true;

    const loadDetails = async () => {
      setIsDetailsLoading(true);
      setDetailsError('');
      try {
        const data = await fetchMovieDetailsOmdb({
          imdbID: selectedImdbId,
          signal: controller.signal
        });
        if (!isActive) return;
        setMovieDetails(data);
      } catch (err) {
        if (err.name === 'AbortError' || !isActive) return;
        setDetailsError(err.message || 'Unable to fetch movie details.');
      } finally {
        if (isActive) {
          setIsDetailsLoading(false);
        }
      }
    };

    loadDetails();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [selectedImdbId]);

  const handleToggleFavorite = (movieSummary) => {
    const exists = favoriteIdsSet.has(movieSummary.imdbID);
    if (exists) {
      setFavorites((prev) => prev.filter((item) => item.imdbID !== movieSummary.imdbID));
      showToast(`Removed "${movieSummary.Title}" from Favorites`, 'info');
    } else {
      const normalized = {
        imdbID: movieSummary.imdbID,
        Title: movieSummary.Title,
        Year: movieSummary.Year,
        Type: movieSummary.Type || 'movie',
        Poster: movieSummary.Poster
      };
      setFavorites((prev) => [normalized, ...prev]);
      showToast(`Added "${movieSummary.Title}" to Favorites`, 'success');
    }
  };

  return (
    <div className="mv-app">
      {toast && (
        <aside className={`mv-toast ${toast.variant}`} role="status">
          {toast.message}
        </aside>
      )}

      <header className="mv-navbar">
        <div className="mv-navbar-inner">
          <div
            className="mv-brand"
            onClick={() => setActiveTab('search')}
            role="button"
            tabIndex={0}
          >
            <span className="mv-brand-logo">CineScope</span>
            <span className="mv-brand-tag">Assignment 10 • OMDb Movie Explorer</span>
          </div>

          <div className="mv-nav-actions">
            <button
              type="button"
              className={`mv-tab-btn ${activeTab === 'search' ? 'active' : ''}`}
              onClick={() => setActiveTab('search')}
            >
              Search Movies
            </button>

            <button
              type="button"
              className={`mv-tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
              onClick={() => setActiveTab('favorites')}
            >
              ★ Favorites ({favorites.length})
            </button>
          </div>
        </div>
      </header>

      <main className="mv-container">
        {activeTab === 'favorites' ? (
          <FavoritesPanel
            favorites={favorites}
            onSelectMovie={(imdbID) => setSelectedImdbId(imdbID)}
            onToggleFavorite={handleToggleFavorite}
            onBackToSearch={() => setActiveTab('search')}
          />
        ) : (
          <>
            {/* Search & Optimization Controls */}
            <section className="mv-search-hero">
              <div className="mv-search-head">
                <h1 className="mv-hero-title">Discover Movies, Series &amp; Ratings</h1>
                <p className="mv-hero-subtitle">
                  Debounced live movie search (450ms), in-flight request cancellation,
                  response caching, and full pagination.
                </p>
              </div>

              <div className="mv-search-controls">
                <div className="mv-search-input-wrap">
                  <input
                    type="text"
                    className="mv-input mv-main-search"
                    placeholder="Type a movie or series title (e.g., Inception, Interstellar, Oppenheimer)..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    aria-label="Search movies"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      className="mv-clear-btn"
                      onClick={() => setSearchTerm('')}
                    >
                      Clear
                    </button>
                  )}
                </div>

                <select
                  className="mv-select"
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  aria-label="Filter by content type"
                >
                  <option value="">All Types</option>
                  <option value="movie">Movies</option>
                  <option value="series">TV Series</option>
                  <option value="episode">Episodes</option>
                </select>

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  className="mv-input mv-year-input"
                  placeholder="Year (YYYY)"
                  value={releaseYear}
                  onChange={(e) =>
                    setReleaseYear(e.target.value.replace(/\D/g, '').slice(0, 4))
                  }
                  aria-label="Filter by release year"
                />
              </div>

              {/* Optimization Telemetry Bar */}
              {debouncedSearchTerm.trim().length >= 2 && !searchError && !isSearching && (
                <div className="mv-telemetry-bar">
                  <span>
                    Found <strong>{totalResults}</strong> result(s) for &ldquo;
                    {debouncedSearchTerm.trim()}&rdquo;
                  </span>
                  <span className="mv-cache-badge">
                    {servedFromCache ? '⚡ Served from Memory Cache' : '🌐 Live Fetch'}
                  </span>
                </div>
              )}
            </section>

            {/* Initial Idle Prompt */}
            {!debouncedSearchTerm.trim() && !isSearching && (
              <div className="mv-empty-panel">
                <span className="mv-pill">Ready to Search</span>
                <h3>Search the Open Movie Database</h3>
                <p>
                  Start typing any movie or series title in the search bar above. Search
                  requests are automatically debounced for optimal performance.
                </p>
              </div>
            )}

            {/* Loading State */}
            {isSearching && (
              <div className="mv-empty-panel" role="status">
                <div className="mv-spinner" />
                <h3>Searching movies...</h3>
                <p>Fetching page {currentPage}</p>
              </div>
            )}

            {/* API / No Results Error */}
            {!isSearching && searchError && (
              <div className="mv-empty-panel error" role="alert">
                <span className="mv-pill danger">No Matches</span>
                <h3>{searchError}</h3>
                <p>Try checking your search query or adjusting the type/year filters.</p>
              </div>
            )}

            {/* Movie Results Grid + Pagination */}
            {!isSearching && !searchError && movies.length > 0 && (
              <>
                <section className="mv-grid">
                  {movies.map((movie) => (
                    <MovieCard
                      key={movie.imdbID}
                      movie={movie}
                      isFavorite={favoriteIdsSet.has(movie.imdbID)}
                      onSelect={(id) => setSelectedImdbId(id)}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  ))}
                </section>

                <PaginationBar
                  currentPage={currentPage}
                  totalResults={totalResults}
                  disabled={isSearching}
                  onPageChange={(nextPage) => {
                    setCurrentPage(nextPage);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}
          </>
        )}
      </main>

      {/* Movie Details & Ratings Modal */}
      {selectedImdbId && (
        <MovieDetailsModal
          movieDetails={movieDetails}
          isLoading={isDetailsLoading}
          error={detailsError}
          isFavorite={favoriteIdsSet.has(selectedImdbId)}
          onToggleFavorite={handleToggleFavorite}
          onClose={() => setSelectedImdbId(null)}
        />
      )}

      <footer className="mv-footer">
        <div className="mv-footer-inner">
          <span>CineScope • Assignment 10 Movie Search Application</span>
          <span>Backend OMDb Proxy • Debouncing • Cache Optimization • Pagination</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
