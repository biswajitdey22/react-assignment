import React, { useState } from 'react';

const MovieDetailsModal = ({
  movieDetails,
  isLoading,
  error,
  isFavorite,
  onToggleFavorite,
  onClose
}) => {
  const [posterFailed, setPosterFailed] = useState(false);

  if (!isLoading && !error && !movieDetails) return null;

  const hasValidPoster =
    movieDetails &&
    movieDetails.Poster &&
    movieDetails.Poster !== 'N/A' &&
    !posterFailed;

  const ratingsList = Array.isArray(movieDetails?.Ratings) ? movieDetails.Ratings : [];

  return (
    <div className="mv-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="mv-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="mv-modal-close"
          onClick={onClose}
          aria-label="Close movie details"
        >
          ✕
        </button>

        {isLoading && (
          <div className="mv-modal-state">
            <div className="mv-spinner" />
            <h3>Loading full movie details & ratings from OMDb...</h3>
          </div>
        )}

        {!isLoading && error && (
          <div className="mv-modal-state error">
            <h3>Could not load movie details</h3>
            <p>{error}</p>
            <button type="button" className="mv-btn secondary" onClick={onClose}>
              Close
            </button>
          </div>
        )}

        {!isLoading && !error && movieDetails && (
          <div className="mv-details-layout">
            <div className="mv-details-poster">
              {hasValidPoster ? (
                <img
                  src={movieDetails.Poster}
                  alt={movieDetails.Title}
                  onError={() => setPosterFailed(true)}
                />
              ) : (
                <div className="mv-poster-fallback large">
                  <span className="mv-fallback-code">OMDb</span>
                  <span>No Official Poster</span>
                </div>
              )}

              <button
                type="button"
                className={`mv-btn ${isFavorite ? 'fav-active' : 'primary'} full-width`}
                onClick={() =>
                  onToggleFavorite({
                    imdbID: movieDetails.imdbID,
                    Title: movieDetails.Title,
                    Year: movieDetails.Year,
                    Type: movieDetails.Type,
                    Poster: movieDetails.Poster
                  })
                }
              >
                {isFavorite ? '★ Saved in Favorites' : '☆ Add to Favorites'}
              </button>
            </div>

            <div className="mv-details-content">
              <div className="mv-details-chips">
                <span className="mv-chip accent">{movieDetails.Type?.toUpperCase()}</span>
                {movieDetails.Rated && movieDetails.Rated !== 'N/A' && (
                  <span className="mv-chip">{movieDetails.Rated}</span>
                )}
                {movieDetails.Runtime && movieDetails.Runtime !== 'N/A' && (
                  <span className="mv-chip">{movieDetails.Runtime}</span>
                )}
                {movieDetails.Year && <span className="mv-chip">{movieDetails.Year}</span>}
              </div>

              <h2 className="mv-details-title">{movieDetails.Title}</h2>

              {movieDetails.Genre && movieDetails.Genre !== 'N/A' && (
                <div className="mv-genre-row">
                  {movieDetails.Genre.split(',').map((g) => (
                    <span key={g.trim()} className="mv-genre-pill">
                      {g.trim()}
                    </span>
                  ))}
                </div>
              )}

              {/* Ratings Strip */}
              <div className="mv-ratings-section">
                <div className="mv-section-heading">Official Critics & Audience Ratings</div>
                <div className="mv-ratings-grid">
                  {movieDetails.imdbRating && movieDetails.imdbRating !== 'N/A' && (
                    <div className="mv-rating-card highlight">
                      <span className="mv-rating-source">IMDb Rating</span>
                      <strong className="mv-rating-score">
                        ★ {movieDetails.imdbRating} / 10
                      </strong>
                      {movieDetails.imdbVotes && movieDetails.imdbVotes !== 'N/A' && (
                        <span className="mv-rating-sub">{movieDetails.imdbVotes} votes</span>
                      )}
                    </div>
                  )}

                  {ratingsList.map((r) => (
                    <div key={r.Source} className="mv-rating-card">
                      <span className="mv-rating-source">{r.Source}</span>
                      <strong className="mv-rating-score">{r.Value}</strong>
                    </div>
                  ))}

                  {(!movieDetails.imdbRating || movieDetails.imdbRating === 'N/A') &&
                    ratingsList.length === 0 && (
                      <div className="mv-rating-empty">
                        No rating scores published on OMDb for this title.
                      </div>
                    )}
                </div>
              </div>

              {/* Plot */}
              {movieDetails.Plot && movieDetails.Plot !== 'N/A' && (
                <div className="mv-plot-block">
                  <div className="mv-section-heading">Synopsis</div>
                  <p>{movieDetails.Plot}</p>
                </div>
              )}

              {/* Credits & Production Metadata */}
              <dl className="mv-meta-grid">
                {movieDetails.Director && movieDetails.Director !== 'N/A' && (
                  <div>
                    <dt>Director</dt>
                    <dd>{movieDetails.Director}</dd>
                  </div>
                )}
                {movieDetails.Writer && movieDetails.Writer !== 'N/A' && (
                  <div>
                    <dt>Writers</dt>
                    <dd>{movieDetails.Writer}</dd>
                  </div>
                )}
                {movieDetails.Actors && movieDetails.Actors !== 'N/A' && (
                  <div>
                    <dt>Cast</dt>
                    <dd>{movieDetails.Actors}</dd>
                  </div>
                )}
                {movieDetails.Released && movieDetails.Released !== 'N/A' && (
                  <div>
                    <dt>Release Date</dt>
                    <dd>{movieDetails.Released}</dd>
                  </div>
                )}
                {movieDetails.Language && movieDetails.Language !== 'N/A' && (
                  <div>
                    <dt>Language</dt>
                    <dd>{movieDetails.Language}</dd>
                  </div>
                )}
                {movieDetails.Country && movieDetails.Country !== 'N/A' && (
                  <div>
                    <dt>Country</dt>
                    <dd>{movieDetails.Country}</dd>
                  </div>
                )}
                {movieDetails.BoxOffice && movieDetails.BoxOffice !== 'N/A' && (
                  <div>
                    <dt>Box Office</dt>
                    <dd>{movieDetails.BoxOffice}</dd>
                  </div>
                )}
                {movieDetails.Awards && movieDetails.Awards !== 'N/A' && (
                  <div>
                    <dt>Awards</dt>
                    <dd>{movieDetails.Awards}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetailsModal;
