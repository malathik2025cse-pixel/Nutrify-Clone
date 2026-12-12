import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getAllFoods } from '../services/foodService';
import { addFoodTrack, getMyTracksByDate, getMyTracksByUserId } from '../services/trackService';
import { formatReadableDate, getTodayIsoDate } from '../utils/dateUtils';
import { computeEntryNutrition, roundMetric, sumDailyNutrition } from '../utils/nutritionUtils';
import FoodImage from '../components/FoodImage';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();

  const [selectedDate, setSelectedDate] = useState(getTodayIsoDate());
  const [foods, setFoods] = useState([]);
  const [dateTracks, setDateTracks] = useState([]);
  const [allTracks, setAllTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Quick log state
  const [quickFoodId, setQuickFoodId] = useState('');
  const [quickQuantity, setQuickQuantity] = useState('1');
  const [logging, setLogging] = useState(false);

  const loadDashboardData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const [foodsList, dayEntries, historyEntries] = await Promise.all([
        getAllFoods(),
        getMyTracksByDate(user.id, selectedDate),
        getMyTracksByUserId(user.id),
      ]);
      setFoods(foodsList);
      setDateTracks(dayEntries);
      setAllTracks(historyEntries);
      if (foodsList.length > 0) {
        setQuickFoodId((prev) => prev || foodsList[0]._id);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [user?.id, selectedDate]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const foodMap = useMemo(() => {
    const map = {};
    foods.forEach((f) => {
      map[f._id] = f;
    });
    return map;
  }, [foods]);

  const dailyTotals = useMemo(() => sumDailyNutrition(dateTracks, foodMap), [dateTracks, foodMap]);

  const macroBreakdown = useMemo(() => {
    const pCal = dailyTotals.protein * 4;
    const cCal = dailyTotals.carbs * 4;
    const fCal = dailyTotals.fats * 9;
    const sum = pCal + cCal + fCal;
    if (sum <= 0) {
      return { proteinPct: 0, carbsPct: 0, fatsPct: 0 };
    }
    return {
      proteinPct: Math.round((pCal / sum) * 100),
      carbsPct: Math.round((cCal / sum) * 100),
      fatsPct: Math.round((fCal / sum) * 100),
    };
  }, [dailyTotals]);

  const recentHistory = useMemo(() => {
    return [...allTracks]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 6);
  }, [allTracks]);

  const handleQuickLog = async (e) => {
    e.preventDefault();
    const qty = Number(quickQuantity);
    if (!quickFoodId || !qty || qty <= 0) {
      showToast('Select a dish and enter a valid serving quantity.', 'error');
      return;
    }
    setLogging(true);
    try {
      const res = await addFoodTrack({
        UserId: user.id,
        foodId: quickFoodId,
        isoDate: selectedDate,
        quantity: qty,
      });
      showToast(res.message || 'Meal added to your daily log!', 'success');
      await loadDashboardData();
    } catch (err) {
      showToast(err.message || 'Could not log meal.', 'error');
    } finally {
      setLogging(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div className="container page-header-inner">
          <div>
            <span className="section-kicker">Nutrition Command Center</span>
            <h1 className="page-title">
              Welcome, {user?.name || user?.email?.split('@')[0] || 'Member'}
            </h1>
            <p className="page-subtitle">
              Real-time caloric and micronutrient overview synced directly with your Nutrify log.
            </p>
          </div>

          <div className="dashboard-header-controls">
            <div className="date-picker-pill">
              <label htmlFor="dash-date">Log Date</label>
              <input
                id="dash-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
            <Link to="/foods" className="btn btn-outline-gold btn-sm">
              Browse Foods
            </Link>
            {isAdmin && (
              <Link to="/admin" className="btn btn-primary btn-sm">
                Admin Studio
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="container">
        {location.state?.adminDenied && (
          <div className="alert alert-error dash-banner">
            Access restricted: Only accounts with the <strong>admin</strong> role can open the Admin
            Studio.
          </div>
        )}

        {error && <div className="alert alert-error dash-banner">{error}</div>}

        {loading ? (
          <div className="spinner-wrap">
            <div className="spinner" />
            <p>Loading your daily nutrition analytics...</p>
          </div>
        ) : (
          <>
            {/* KPI Row */}
            <section className="kpi-grid" aria-label="Daily Nutrition Summary">
              <div className="kpi-card kpi-card-highlight surface-card">
                <span className="kpi-label">Calories Logged</span>
                <strong className="kpi-value">{roundMetric(dailyTotals.calories, 0)}</strong>
                <span className="kpi-unit">kcal on {formatReadableDate(selectedDate)}</span>
              </div>

              <div className="kpi-card surface-card">
                <span className="kpi-label">Protein</span>
                <strong className="kpi-value">{roundMetric(dailyTotals.protein)} g</strong>
                <span className="kpi-unit">{macroBreakdown.proteinPct}% of macro energy</span>
              </div>

              <div className="kpi-card surface-card">
                <span className="kpi-label">Carbohydrates</span>
                <strong className="kpi-value">{roundMetric(dailyTotals.carbs)} g</strong>
                <span className="kpi-unit">{macroBreakdown.carbsPct}% of macro energy</span>
              </div>

              <div className="kpi-card surface-card">
                <span className="kpi-label">Fats</span>
                <strong className="kpi-value">{roundMetric(dailyTotals.fats)} g</strong>
                <span className="kpi-unit">{macroBreakdown.fatsPct}% of macro energy</span>
              </div>

              <div className="kpi-card surface-card">
                <span className="kpi-label">Dietary Fiber</span>
                <strong className="kpi-value">{roundMetric(dailyTotals.fiber)} g</strong>
                <span className="kpi-unit">{dateTracks.length} meal entries today</span>
              </div>
            </section>

            {/* Main Dashboard Grid */}
            <section className="dashboard-main-grid">
              {/* Left Column: Macro Balance + Today's Meals */}
              <div className="dashboard-col-primary">
                <div className="surface-card panel-box">
                  <div className="panel-head">
                    <div>
                      <span className="section-kicker">Energy Distribution</span>
                      <h2 className="display-heading">Macro &amp; Micronutrients</h2>
                    </div>
                    <span className="badge badge-gold">{dateTracks.length} Entries</span>
                  </div>

                  <div className="macro-bar-track" aria-label="Calorie distribution bar">
                    <div
                      className="macro-bar-seg seg-protein"
                      style={{ width: `${macroBreakdown.proteinPct}%` }}
                      title={`Protein ${macroBreakdown.proteinPct}%`}
                    />
                    <div
                      className="macro-bar-seg seg-carbs"
                      style={{ width: `${macroBreakdown.carbsPct}%` }}
                      title={`Carbs ${macroBreakdown.carbsPct}%`}
                    />
                    <div
                      className="macro-bar-seg seg-fats"
                      style={{ width: `${macroBreakdown.fatsPct}%` }}
                      title={`Fats ${macroBreakdown.fatsPct}%`}
                    />
                  </div>

                  <div className="macro-legend">
                    <span>
                      <i className="dot-protein" /> Protein ({macroBreakdown.proteinPct}%)
                    </span>
                    <span>
                      <i className="dot-carbs" /> Carbs ({macroBreakdown.carbsPct}%)
                    </span>
                    <span>
                      <i className="dot-fats" /> Fats ({macroBreakdown.fatsPct}%)
                    </span>
                  </div>

                  <div className="micro-strip">
                    <div className="micro-pill">
                      <span>Sugar</span>
                      <strong>{roundMetric(dailyTotals.sugar)} g</strong>
                    </div>
                    <div className="micro-pill">
                      <span>Sodium</span>
                      <strong>{roundMetric(dailyTotals.sodium)} mg</strong>
                    </div>
                    <div className="micro-pill">
                      <span>Potassium</span>
                      <strong>{roundMetric(dailyTotals.potassium)} mg</strong>
                    </div>
                    <div className="micro-pill">
                      <span>Vitamin C</span>
                      <strong>{roundMetric(dailyTotals.vitaminC)} mg</strong>
                    </div>
                    <div className="micro-pill">
                      <span>Calcium</span>
                      <strong>{roundMetric(dailyTotals.calcium)} mg</strong>
                    </div>
                    <div className="micro-pill">
                      <span>Iron</span>
                      <strong>{roundMetric(dailyTotals.iron)} mg</strong>
                    </div>
                  </div>
                </div>

                {/* Today's Tracked Meals */}
                <div className="surface-card panel-box">
                  <div className="panel-head">
                    <div>
                      <span className="section-kicker">Selected Date</span>
                      <h2 className="display-heading">Meals Logged</h2>
                    </div>
                    <Link to="/tracker" className="inline-gold-link">
                      Full Tracker &rarr;
                    </Link>
                  </div>

                  {dateTracks.length === 0 ? (
                    <div className="empty-state">
                      <h3>No Meals Logged Yet</h3>
                      <p>
                        Use the quick logger on the right or browse the food catalog to record meals
                        for {formatReadableDate(selectedDate)}.
                      </p>
                      <Link to="/foods" className="btn btn-outline-gold btn-sm">
                        Explore Food Catalog
                      </Link>
                    </div>
                  ) : (
                    <div className="logged-meal-list">
                      {dateTracks.map((entry) => {
                        const food =
                          entry.foodId && typeof entry.foodId === 'object'
                            ? entry.foodId
                            : foodMap[entry.foodId];
                        const scaled = computeEntryNutrition(food, entry.quantity);
                        return (
                          <div key={entry._id} className="logged-meal-row">
                            <FoodImage
                              src={food?.image}
                              alt={food?.name || 'Food'}
                              className="logged-meal-img"
                            />
                            <div className="logged-meal-info">
                              <h4>{food?.name || 'Tracked Food'}</h4>
                              <p>
                                {entry.quantity} serving(s) &bull;{' '}
                                {food ? `${food.servingSize} ${food.servingUnit}/serving` : ''}
                              </p>
                            </div>
                            <div className="logged-meal-metrics">
                              <strong>{roundMetric(scaled.calories, 0)} kcal</strong>
                              <span>
                                P {roundMetric(scaled.protein)}g &bull; C {roundMetric(scaled.carbs)}g
                                &bull; F {roundMetric(scaled.fats)}g
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Quick Log + Recent History */}
              <div className="dashboard-col-side">
                <div className="surface-card panel-box">
                  <div className="panel-head">
                    <div>
                      <span className="section-kicker">Fast Action</span>
                      <h2 className="display-heading">Quick Log Meal</h2>
                    </div>
                  </div>

                  {foods.length === 0 ? (
                    <p className="muted-note">
                      No dishes are currently available in the database.{' '}
                      {isAdmin ? 'Add your first dish in Admin Studio.' : 'Ask an admin to add dishes.'}
                    </p>
                  ) : (
                    <form onSubmit={handleQuickLog} className="quick-log-form">
                      <div className="form-group">
                        <label htmlFor="quick-food-select" className="form-label">
                          Select Food Dish
                        </label>
                        <select
                          id="quick-food-select"
                          className="form-control"
                          value={quickFoodId}
                          onChange={(e) => setQuickFoodId(e.target.value)}
                        >
                          {foods.map((food) => (
                            <option key={food._id} value={food._id}>
                              {food.name} ({food.calories} kcal / {food.servingSize}
                              {food.servingUnit})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label htmlFor="quick-qty" className="form-label">
                          Servings
                        </label>
                        <input
                          id="quick-qty"
                          type="number"
                          min="0.25"
                          step="0.25"
                          className="form-control"
                          value={quickQuantity}
                          onChange={(e) => setQuickQuantity(e.target.value)}
                        />
                      </div>

                      <button type="submit" className="btn btn-primary" disabled={logging}>
                        {logging ? 'Adding...' : 'Log to Selected Date'}
                      </button>
                    </form>
                  )}
                </div>

                <div className="surface-card panel-box">
                  <div className="panel-head">
                    <div>
                      <span className="section-kicker">Timeline</span>
                      <h2 className="display-heading">Recent Logs</h2>
                    </div>
                    <span className="badge badge-orange">{allTracks.length} Total</span>
                  </div>

                  {recentHistory.length === 0 ? (
                    <p className="muted-note">Your historical food logs will appear here.</p>
                  ) : (
                    <ul className="history-compact-list">
                      {recentHistory.map((item) => {
                        const food =
                          typeof item.foodId === 'object' && item.foodId !== null
                            ? item.foodId
                            : foodMap[item.foodId];
                        return (
                          <li key={item._id} className="history-compact-item">
                            <div>
                              <strong>{food?.name || `Food #${String(item.foodId).slice(-5)}`}</strong>
                              <span>
                                {formatReadableDate(item.date)} &bull; {item.quantity} serving(s)
                              </span>
                            </div>
                            <span className="history-kcal">
                              {food ? `${roundMetric(food.calories * item.quantity, 0)} kcal` : '—'}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
