import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getAllFoods } from '../services/foodService';
import { addFoodTrack } from '../services/trackService';
import { getTodayIsoDate } from '../utils/dateUtils';
import { roundMetric } from '../utils/nutritionUtils';
import FoodImage from '../components/FoodImage';
import './FoodDetailsPage.css';

export default function FoodDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [food, setFood] = useState(location.state?.food || null);
  const [loading, setLoading] = useState(!location.state?.food);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState('1');
  const [isoDate, setIsoDate] = useState(getTodayIsoDate());
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (food && food._id === id) return;
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const list = await getAllFoods();
        const found = list.find((item) => item._id === id);
        if (!active) return;
        if (!found) {
          setError('Food item could not be found in the catalog.');
        } else {
          setFood(found);
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load dish details.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, food]);

  const qty = Number(quantity) || 0;

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    if (!qty || qty <= 0) {
      showToast('Please enter a serving quantity greater than 0.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await addFoodTrack({
        UserId: user.id,
        foodId: food._id,
        isoDate,
        quantity: qty,
      });
      showToast(res.message || 'Added to your daily track!', 'success');
      navigate('/tracker');
    } catch (err) {
      showToast(err.message || 'Failed to log food.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="spinner-wrap">
          <div className="spinner" />
          <p>Loading nutritional profile...</p>
        </div>
      </div>
    );
  }

  if (error || !food) {
    return (
      <div className="container food-detail-fallback">
        <div className="empty-state">
          <h3>Dish Not Found</h3>
          <p>{error || 'This dish could not be located.'}</p>
          <Link to="/foods" className="btn btn-outline-gold btn-sm">
            Back to Food Catalog
          </Link>
        </div>
      </div>
    );
  }

  const nutrientRows = [
    { label: 'Calories', value: food.calories * qty, unit: 'kcal' },
    { label: 'Protein', value: food.protein * qty, unit: 'g' },
    { label: 'Carbohydrates', value: food.carbs * qty, unit: 'g' },
    { label: 'Total Fats', value: food.fats * qty, unit: 'g' },
    { label: 'Dietary Fiber', value: food.fiber * qty, unit: 'g' },
    { label: 'Sugar', value: food.sugar * qty, unit: 'g' },
    { label: 'Saturated Fat', value: food.saturatedFat * qty, unit: 'g' },
    { label: 'Cholesterol', value: food.cholesterol * qty, unit: 'mg' },
    { label: 'Sodium', value: food.sodium * qty, unit: 'mg' },
    { label: 'Potassium', value: food.potassium * qty, unit: 'mg' },
    { label: 'Vitamin C', value: food.vitaminC * qty, unit: 'mg' },
    { label: 'Calcium', value: food.calcium * qty, unit: 'mg' },
    { label: 'Iron', value: food.iron * qty, unit: 'mg' },
  ];

  return (
    <div className="food-details-page">
      <div className="page-header">
        <div className="container page-header-inner">
          <div>
            <Link to="/foods" className="back-crumb">
              &larr; Back to Food Catalog
            </Link>
            <h1 className="page-title">{food.name}</h1>
            <div className="detail-badges">
              <span className="badge badge-gold">{food.category}</span>
              <span className="badge badge-orange">{food.foodType}</span>
              <span className="badge badge-success">
                1 Serving = {food.servingSize} {food.servingUnit}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container detail-grid">
        <div className="detail-left">
          <div className="detail-image-frame surface-card">
            <FoodImage src={food.image} alt={food.name} />
          </div>

          <div className="surface-card detail-log-box">
            <span className="section-kicker">Daily Diary</span>
            <h2 className="display-heading">Log This Dish</h2>
            <form onSubmit={handleLogSubmit} className="detail-log-form">
              <div className="detail-log-inputs">
                <div className="form-group">
                  <label htmlFor="detail-qty" className="form-label">
                    Servings
                  </label>
                  <input
                    id="detail-qty"
                    type="number"
                    min="0.25"
                    step="0.25"
                    className="form-control"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="detail-date" className="form-label">
                    Date
                  </label>
                  <input
                    id="detail-date"
                    type="date"
                    className="form-control"
                    value={isoDate}
                    onChange={(e) => setIsoDate(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Logging...' : 'Add to Daily Track'}
              </button>
            </form>
          </div>
        </div>

        <div className="surface-card detail-nutrition-card">
          <div className="nutrition-card-head">
            <div>
              <span className="section-kicker">Complete Profile</span>
              <h2 className="display-heading">Nutrition Facts</h2>
            </div>
            <span className="serving-multiplier">
              Showing {qty || 0} serving(s) ({roundMetric(food.servingSize * qty)} {food.servingUnit})
            </span>
          </div>

          <div className="nutrition-table">
            {nutrientRows.map((row) => (
              <div key={row.label} className="nutrition-row">
                <span className="nutr-name">{row.label}</span>
                <strong className="nutr-val">
                  {roundMetric(row.value)} {row.unit}
                </strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
