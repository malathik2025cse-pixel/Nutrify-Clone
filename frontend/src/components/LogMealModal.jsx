import { useState } from 'react';
import { addFoodTrack } from '../services/trackService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getTodayIsoDate } from '../utils/dateUtils';
import { roundMetric } from '../utils/nutritionUtils';
import FoodImage from './FoodImage';
import './LogMealModal.css';

export default function LogMealModal({ food, onClose, onSuccess }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState('1');
  const [isoDate, setIsoDate] = useState(getTodayIsoDate());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!food) return null;

  const qtyNum = Number(quantity) || 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!qtyNum || qtyNum <= 0) {
      setError('Please enter a valid serving quantity greater than 0.');
      return;
    }
    if (!isoDate) {
      setError('Please select a date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await addFoodTrack({
        UserId: user.id,
        foodId: food._id,
        isoDate,
        quantity: qtyNum,
      });
      showToast(res.message || 'Food item added to your track!', 'success');
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to log food item.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="log-modal-title">
      <div className="modal-panel surface-card">
        <div className="modal-header">
          <div>
            <span className="section-kicker">Daily Nutrition Log</span>
            <h3 id="log-modal-title" className="display-heading">
              Track {food.name}
            </h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            &times;
          </button>
        </div>

        <div className="modal-food-preview">
          <FoodImage src={food.image} alt={food.name} className="modal-food-thumb" />
          <div>
            <span className="badge badge-gold">{food.category}</span>
            <p className="modal-serving-meta">
              1 serving = {food.servingSize} {food.servingUnit} &bull; {food.calories} kcal
            </p>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="modal-form-row">
            <div className="form-group">
              <label htmlFor="track-quantity" className="form-label">
                Servings (Quantity)
              </label>
              <input
                id="track-quantity"
                type="number"
                step="0.25"
                min="0.25"
                className="form-control"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="track-date" className="form-label">
                Date
              </label>
              <input
                id="track-date"
                type="date"
                className="form-control"
                value={isoDate}
                onChange={(e) => setIsoDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="modal-macro-preview">
            <div>
              <span>Calories</span>
              <strong>{roundMetric(food.calories * qtyNum, 0)} kcal</strong>
            </div>
            <div>
              <span>Protein</span>
              <strong>{roundMetric(food.protein * qtyNum)} g</strong>
            </div>
            <div>
              <span>Carbs</span>
              <strong>{roundMetric(food.carbs * qtyNum)} g</strong>
            </div>
            <div>
              <span>Fats</span>
              <strong>{roundMetric(food.fats * qtyNum)} g</strong>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Logging...' : 'Add to Daily Track'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
