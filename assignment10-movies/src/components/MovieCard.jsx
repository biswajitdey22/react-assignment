import React, { useState } from 'react';

const MovieCard = ({ movie, isFavorite, onSelect, onToggleFavorite }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const hasValidPoster =
    movie.Poster && movie.Poster !== 'N/A' && !imgFailed;

  return (
    <article className="mv-card">
      <div className="mv-poster-wrap" onClick={() => onSelect(movie.imdbID)}>
        {hasValidPoster ? (
          <img
            src={movie.Poster}
            alt={`${movie.Title} poster`}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="mv-poster-fallback">
            <span className="mv-fallback-code">OMDb</span>
            <span>No Official Poster</span>
          </div>
        )}

        <span className="mv-type-badge">{movie.Type || 'title'}</span>

        <button
          type="button"
          className={`mv-fav-toggle ${isFavorite ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(movie);
          }}
          title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
          aria-label={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
        >
          {isFavorite ? '★ Saved' : '☆ Favorite'}
        </button>
      </div>

      <div className="mv-card-body">
        <div className="mv-year-row">
          <span className="mv-year">{movie.Year}</span>
          <span className="mv-imdb-id">{movie.imdbID}</span>
        </div>

        <h3 className="mv-title" onClick={() => onSelect(movie.imdbID)}>
          {movie.Title}
        </h3>

        <button
          type="button"
          className="mv-details-btn"
          onClick={() => onSelect(movie.imdbID)}
        >
          View Details & Ratings
        </button>
      </div>
    </article>
  );
};

export default MovieCard;
