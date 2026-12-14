import React from 'react';
import MovieCard from './MovieCard';

const FavoritesPanel = ({
  favorites,
  onSelectMovie,
  onToggleFavorite,
  onBackToSearch
}) => {
  return (
    <section className="mv-favorites-section">
      <div className="mv-fav-header">
        <div>
          <h2 className="mv-section-title">Saved Favorites Collection</h2>
          <p className="mv-section-subtitle">
            Select any saved title below to inspect its full OMDb details, plot, and ratings.
          </p>
        </div>

        <button type="button" className="mv-btn secondary" onClick={onBackToSearch}>
          ← Back to Search Results
        </button>
      </div>

      {favorites.length === 0 ? (
        <div className="mv-empty-panel">
          <span className="mv-pill">Favorites Empty</span>
          <h3>You haven&rsquo;t added any favorite movies yet</h3>
          <p>
            Search for movies via the OMDb API and click <strong>☆ Favorite</strong> on any
            movie card or details view to save it here.
          </p>
          <button type="button" className="mv-btn primary" onClick={onBackToSearch}>
            Explore Movies
          </button>
        </div>
      ) : (
        <div className="mv-grid">
          {favorites.map((movie) => (
            <MovieCard
              key={movie.imdbID}
              movie={movie}
              isFavorite
              onSelect={onSelectMovie}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default FavoritesPanel;
