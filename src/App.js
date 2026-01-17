import React, { useState, useEffect } from 'react';
import "./App.css";

function MovieReviewApp() {

  const [movieTitle, setMovieTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState('');
  const [recommended, setRecommended] = useState('Yes');
  const [errors, setErrors] = useState({});
  const [submittedReview, setSubmittedReview] = useState(null);
  const [allReviews, setAllReviews] = useState([]);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const savedReviews = localStorage.getItem('movieReviews');
    if (savedReviews) {
      try {
        setAllReviews(JSON.parse(savedReviews));
      } catch (error) {
        console.error('Error loading reviews from localStorage:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (allReviews.length > 0) {
      localStorage.setItem('movieReviews', JSON.stringify(allReviews));
    }
  }, [allReviews]);

  const validate = () => {
    
    let tempErrors = {};

    if (!movieTitle) tempErrors.movieTitle = 'Movie title is required';
    if (reviewText.length < 10) tempErrors.reviewText = 'Review must be at least 10 characters';
    if (!rating || rating < 1 || rating > 5) tempErrors.rating = 'Rating must be 1-5';
    setErrors(tempErrors);

    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      if (editingId) {
        // Update existing review
        const updatedReviews = allReviews.map(review =>
          review.id === editingId
            ? {
                ...review,
                movieTitle,
                reviewText,
                rating,
                recommended,
              }
            : review
        );
        setAllReviews(updatedReviews);
        localStorage.setItem('movieReviews', JSON.stringify(updatedReviews));
        setEditingId(null);
      } else {
        // Create new review
        const newReview = {
          id: Date.now(),
          movieTitle,
          reviewText,
          rating,
          recommended,
          date: new Date().toLocaleDateString(),
        };

        setAllReviews([newReview, ...allReviews]);
        setSubmittedReview(newReview);
      }

      setMovieTitle('');
      setReviewText('');
      setRating('');
      setRecommended('Yes');
      setErrors({});
    }
  };

  const editReview = (review) => {
    setMovieTitle(review.movieTitle);
    setReviewText(review.reviewText);
    setRating(String(review.rating));
    setRecommended(review.recommended);
    setEditingId(review.id);
    setSubmittedReview(null);
    window.scrollTo(0, 0);
  };

  const cancelEdit = () => {
    setMovieTitle('');
    setReviewText('');
    setRating('');
    setRecommended('Yes');
    setEditingId(null);
    setErrors({});
  };

  const deleteReview = (id) => {
    const updatedReviews = allReviews.filter(review => review.id !== id);
    setAllReviews(updatedReviews);
    localStorage.setItem('movieReviews', JSON.stringify(updatedReviews));
  };


  const clearAllReviews = () => {
    if (window.confirm('Are you sure you want to delete all reviews?')) {
      setAllReviews([]);
      localStorage.removeItem('movieReviews');
    }
  };

  return (
    <div className="container">
        <h1 style={{textAlign: 'center', marginBottom: '2rem', color: '#333'}}>Movie Review</h1>
      <form className="review-form" onSubmit={handleSubmit}>
        {editingId && <div style={{backgroundColor: '#fff3cd', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', color: '#856404', textAlign: 'center'}}>✏️ Editing Mode - Update and save your changes</div>}
        
        <div className="form-group">
          
          <label>Movie Title</label>
          <input 
            type="text"
            value={movieTitle}
            placeholder="Enter movie title (e.g., The Shawshank Redemption)"
            onChange={(e) => setMovieTitle(e.target.value)}
            className={errors.movieTitle ? 'input-error' : ''}
          />
          {errors.movieTitle && <span className="error-text">{errors.movieTitle}</span>}

        </div>

        <div className="form-group">
          
          <label>Review Text</label>
          <textarea
            value={reviewText}
            placeholder="Share your thoughts about the movie... (minimum 10 characters)"
            onChange={(e) => setReviewText(e.target.value)}
            className={errors.reviewText ? 'input-error' : ''}
          />
          {errors.reviewText && <span className="error-text">{errors.reviewText}</span>}

        </div>

          <label>Rating (1-5)</label>
          <div className="rating">
          
            {[1, 2, 3, 4, 5].map((num) =>
            <label key={num}>
              <input
              type="radio"
              name="rating"
              value={num}
              checked={rating === String(num)}
              onChange={(e) => setRating(e.target.value)}
            /> {num}  
            </label>
          
          )}
          </div>
        
          <div className="form-group">
            {errors.rating && <span className="error-text">{errors.rating}</span>}
          </div>

          <div className="form-group">
              <label>Recommended?</label>
              <select value={recommended} onChange={(e) => setRecommended(e.target.value)}>
                <option value="Yes">✓ Yes</option>
                <option value="No">✗ No</option>
              </select>
          </div>

        <div style={{display: 'flex', gap: '1rem'}}>
          <button type="submit" style={{flex: 1}}>{editingId ? 'Update Review' : 'Submit Review'}</button>
          {editingId && <button type="button" onClick={cancelEdit} style={{flex: 1, background: '#6c757d'}} onMouseEnter={(e) => e.target.style.background = '#5a6268'} onMouseLeave={(e) => e.target.style.background = '#6c757d'}>Cancel</button>}
        </div>
      </form>

      {submittedReview && (
        <div className="submitted-display">
          <h2 style={{textAlign: 'center', marginBottom: '1.5rem'}}>Your Submitted Review:</h2>
          
          <div className="review-card" style={{textAlign: 'center'}}>
            <h3>{submittedReview.movieTitle}</h3>
            <p><strong>Rating:</strong> {submittedReview.rating} / 5 ⭐</p>
            <p>{submittedReview.reviewText}</p>
            <p><strong>Recommended:</strong> {submittedReview.recommended}</p>
            <p className="date">{submittedReview.date}</p>
          </div>
        </div>
      )}

      {allReviews.length > 0 && (
        <div className="submitted-display">
          <div className="reviews-header">
            <h2 style={{textAlign: 'center', width: '100%', marginBottom: '1rem'}}>All Reviews ({allReviews.length})</h2>
            <button className="clear-btn" onClick={clearAllReviews} style={{alignSelf: 'center'}}>Clear All</button>
          </div>
          
          {allReviews.map((review) => (
            <div key={review.id} className="review-card" style={{textAlign: 'center'}}>
              <div className="review-card-header">
                <div>
                  <h3>{review.movieTitle}</h3>
                  <p><strong>Rating:</strong> {review.rating} / 5 ⭐</p>
                </div>
                <button className="delete-btn" onClick={() => deleteReview(review.id)} title="Remove this review">✕</button>
              </div>
              <p>{review.reviewText}</p>
              <p><strong>Recommended:</strong> {review.recommended}</p>
              <p className="date">{review.date}</p>
              <div style={{display: 'flex', gap: '0.75rem', justifyContent: 'center'}}>
                <button className="edit-btn" onClick={() => editReview(review)}>✎ Edit</button>
                <button className="remove-btn" onClick={() => deleteReview(review.id)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MovieReviewApp;
