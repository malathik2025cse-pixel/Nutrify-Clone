import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getAllFoods } from '../services/foodService';
import { addFoodTrack, getMyTracksByDate, getMyTracksByUserId } from '../services/trackService';
import { formatReadableDate, getTodayIsoDate } from '../utils/dateUtils';
import { computeEntryNutrition, roundMetric, sumDailyNutrition } from '../utils/nutritionUtils';
import FoodImage from '../components/FoodImage';
import './TrackerPage.css';

export default function TrackerPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('daily');
  const [selectedDate, setSelectedDate] = useState(getTodayIsoDate());
  const [foods, setFoods] = useState([]);
  const [dateTracks, setDateTracks] = useState([]);
  const [allTracks, setAllTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [selectedFoodId, setSelectedFoodId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [submitting, setSubmitting] = useState(false);

  const loadTrackerData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const [foodsData, byDateData, allUserData] = await Promise.all([
        getAllFoods(),
        getMyTracksByDate(user.id, selectedDate),
        getMyTracksByUserId(user.id),
      ]);
      setFoods(foodsData);
      setDateTracks(byDateData);
      setAllTracks(allUserData);
      if (foodsData.length > 0) {
        setSelectedFoodId((prev) => prev || foodsData[0]._id);
      }
    } catch (err) {
      setError(err.message || 'Unable to load food tracker.');
    } finally {
      setLoading(false);
    }
  }, [user?.id, selectedDate]);

  useEffect(() => {
    loadTrackerData();
  }, [loadTrackerData]);

  const foodMap = useMemo(() => {
    const map = {};
    foods.forEach((f) => {
      map[f._id] = f;
    });
    return map;
  }, [foods]);

  const dailyTotals = useMemo(() => sumDailyNutrition(dateTracks, foodMap), [dateTracks, foodMap]);

  const sortedAllTracks = useMemo(() => {
    return [...allTracks].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [allTracks]);

  const handleAddTrack = async (e) => {
    e.preventDefault();
    const qty = Number(quantity);
    if (!selectedFoodId) {
      showToast('Please select a food item.', 'error');
      return;
    }
    if (!qty || qty <= 0) {
      showToast('Quantity must be greater than 0.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await addFoodTrack({
        UserId: user.id,
        foodId: selectedFoodId,
        isoDate: selectedDate,
        quantity: qty,
      });
      showToast(res.message || 'Food item added to your track.', 'success');
      setQuantity('1');
      await loadTrackerData();
    } catch (err) {
      showToast(err.message || 'Unable to log food item.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tracker-page">
      <div className="page-header">
        <div className="container page-header-inner">
          <div>
            <span className="section-kicker">Diet Diary &amp; History</span>
            <h1 className="page-title">Food Tracker</h1>
            <p className="page-subtitle">
              Log meals for any date and audit your macro and micronutrient totals.
            </p>
          </div>

          <div className="tracker-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'daily'}
              className={`cat-pill ${activeTab === 'daily' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('daily')}
            >
              Daily Log
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'history'}
              className={`cat-pill ${activeTab === 'history' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              All History ({allTracks.length})
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        {error && <div className="alert alert-error tracker-alert">{error}</div>}

        {loading ? (
          <div className="spinner-wrap">
            <div className="spinner" />
            <p>Syncing your meal log...</p>
          </div>
        ) : activeTab === 'daily' ? (
          <div className="tracker-grid">
            {/* Left: Log Meal Form + Date Selector */}
            <aside className="surface-card tracker-form-card">
              <span className="section-kicker">Add Entry</span>
              <h2 className="display-heading">Log a Meal</h2>

              <form onSubmit={handleAddTrack} className="tracker-form">
                <div className="form-group">
                  <label htmlFor="tracker-date" className="form-label">
                    Date
                  </label>
                  <input
                    id="tracker-date"
                    type="date"
                    className="form-control"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="tracker-food" className="form-label">
                    Food Item
                  </label>
                  <select
                    id="tracker-food"
                    className="form-control"
                    value={selectedFoodId}
                    onChange={(e) => setSelectedFoodId(e.target.value)}
                    disabled={foods.length === 0}
                  >
                    {foods.length === 0 ? (
                      <option value="">No foods available</option>
                    ) : (
                      foods.map((f) => (
                        <option key={f._id} value={f._id}>
                          {f.name} ({f.calories} kcal / {f.servingSize}
                          {f.servingUnit})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="tracker-qty" className="form-label">
                    Servings (Quantity)
                  </label>
                  <input
                    id="tracker-qty"
                    type="number"
                    min="0.25"
                    step="0.25"
                    className="form-control"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting || foods.length === 0}
                >
                  {submitting ? 'Adding...' : 'Add to Track'}
                </button>
              </form>

              <p className="tracker-api-note">
                Entries are saved directly to MongoDB. Note: The current backend API supports adding
                and viewing tracked items; editing or deleting individual track rows is not exposed
                in backend routes.
              </p>
            </aside>

            {/* Right: Selected Date Summary + Items */}
            <div className="tracker-daily-col">
              <div className="surface-card tracker-summary-card">
                <div className="panel-head">
                  <div>
                    <span className="section-kicker">Daily Totals</span>
                    <h2 className="display-heading">{formatReadableDate(selectedDate)}</h2>
                  </div>
                  <span className="badge badge-orange">{dateTracks.length} Meals</span>
                </div>

                <div className="tracker-totals-grid">
                  <div className="tot-box">
                    <span>Calories</span>
                    <strong>{roundMetric(dailyTotals.calories, 0)} kcal</strong>
                  </div>
                  <div className="tot-box">
                    <span>Protein</span>
                    <strong>{roundMetric(dailyTotals.protein)} g</strong>
                  </div>
                  <div className="tot-box">
                    <span>Carbs</span>
                    <strong>{roundMetric(dailyTotals.carbs)} g</strong>
                  </div>
                  <div className="tot-box">
                    <span>Fats</span>
                    <strong>{roundMetric(dailyTotals.fats)} g</strong>
                  </div>
                  <div className="tot-box">
                    <span>Fiber</span>
                    <strong>{roundMetric(dailyTotals.fiber)} g</strong>
                  </div>
                  <div className="tot-box">
                    <span>Vitamin C</span>
                    <strong>{roundMetric(dailyTotals.vitaminC)} mg</strong>
                  </div>
                </div>
              </div>

              <div className="surface-card tracker-entries-card">
                <div className="panel-head">
                  <h2 className="display-heading">Meals Eaten on Selected Date</h2>
                </div>

                {dateTracks.length === 0 ? (
                  <div className="empty-state">
                    <h3>No Entries for This Date</h3>
                    <p>
                      Select another date or log a dish using the form on the left.
                    </p>
                    <Link to="/foods" className="btn btn-outline-gold btn-sm">
                      Browse Food Catalog
                    </Link>
                  </div>
                ) : (
                  <div className="tracker-entry-list">
                    {dateTracks.map((entry) => {
                      const food =
                        entry.foodId && typeof entry.foodId === 'object'
                          ? entry.foodId
                          : foodMap[entry.foodId];
                      const scaled = computeEntryNutrition(food, entry.quantity);
                      return (
                        <div key={entry._id} className="tracker-entry-item">
                          <FoodImage
                            src={food?.image}
                            alt={food?.name || 'Tracked food'}
                            className="tracker-entry-img"
                          />
                          <div className="tracker-entry-info">
                            <h4>{food?.name || 'Dish'}</h4>
                            <p>
                              {entry.quantity} serving(s) &bull;{' '}
                              {food ? `${food.servingSize} ${food.servingUnit}` : ''}
                            </p>
                          </div>
                          <div className="tracker-entry-macros">
                            <strong>{roundMetric(scaled.calories, 0)} kcal</strong>
                            <span>
                              P {roundMetric(scaled.protein)}g &bull; C {roundMetric(scaled.carbs)}g
                              &bull; F {roundMetric(scaled.fats)}g
                            </span>
                          </div>
                          {food?._id && (
                            <Link
                              to={`/foods/${food._id}`}
                              state={{ food }}
                              className="btn btn-ghost btn-sm"
                            >
                              View
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* All History Tab */
          <div className="surface-card history-table-card">
            <div className="panel-head">
              <div>
                <span className="section-kicker">Complete Record</span>
                <h2 className="display-heading">All Tracked Meals</h2>
              </div>
              <span className="badge badge-gold">{sortedAllTracks.length} Entries</span>
            </div>

            {sortedAllTracks.length === 0 ? (
              <div className="empty-state">
                <h3>No Tracking History Yet</h3>
                <p>Switch to the Daily Log tab to record your first meal.</p>
              </div>
            ) : (
              <div className="table-scroll">
                <table className="nutrify-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Dish</th>
                      <th>Servings</th>
                      <th>Calories</th>
                      <th>Protein</th>
                      <th>Carbs</th>
                      <th>Fats</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedAllTracks.map((row) => {
                      const food =
                        typeof row.foodId === 'object' && row.foodId !== null
                          ? row.foodId
                          : foodMap[row.foodId];
                      const scaled = computeEntryNutrition(food, row.quantity);
                      return (
                        <tr key={row._id}>
                          <td>{formatReadableDate(row.date)}</td>
                          <td>
                            {food ? (
                              <Link to={`/foods/${food._id}`} state={{ food }} className="table-food-link">
                                {food.name}
                              </Link>
                            ) : (
                              `Food #${String(row.foodId).slice(-6)}`
                            )}
                          </td>
                          <td>{row.quantity}</td>
                          <td className="kcal-cell">{roundMetric(scaled.calories, 0)} kcal</td>
                          <td>{roundMetric(scaled.protein)} g</td>
                          <td>{roundMetric(scaled.carbs)} g</td>
                          <td>{roundMetric(scaled.fats)} g</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
