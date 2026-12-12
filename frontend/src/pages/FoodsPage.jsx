import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getAllFoods, searchFoodsByName } from '../services/foodService';
import FoodImage from '../components/FoodImage';
import LogMealModal from '../components/LogMealModal';
import './FoodsPage.css';

const CATEGORIES = ['All', 'Fruits', 'Indian Dishes', 'Grains'];

export default function FoodsPage() {
  const { isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlCategory = searchParams.get('category') || 'All';
  const [activeCategory, setActiveCategory] = useState(
    CATEGORIES.includes(urlCategory) ? urlCategory : 'All'
  );
  const [foodTypeFilter, setFoodTypeFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFoodForLog, setSelectedFoodForLog] = useState(null);

  useEffect(() => {
    const nextCat = CATEGORIES.includes(urlCategory) ? urlCategory : 'All';
    setActiveCategory(nextCat);
  }, [urlCategory]);

  const fetchFoods = useCallback(async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const data = query.trim() ? await searchFoodsByName(query) : await getAllFoods();
      setFoods(data);
    } catch (err) {
      setError(err.message || 'Unable to fetch foods.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      fetchFoods('');
      return;
    }
    const timer = setTimeout(() => {
      fetchFoods(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, fetchFoods]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchFoods(searchTerm);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
  };

  const handleResetAllFilters = () => {
    setSearchTerm('');
    setActiveCategory('All');
    setFoodTypeFilter('All');
    const next = new URLSearchParams(searchParams);
    next.delete('category');
    setSearchParams(next, { replace: true });
  };

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') {
      next.delete('category');
    } else {
      next.set('category', cat);
    }
    setSearchParams(next, { replace: true });
  };

  const availableFoodTypes = useMemo(() => {
    const types = new Set(foods.map((f) => f.foodType).filter(Boolean));
    return ['All', ...Array.from(types)];
  }, [foods]);

  const filteredFoods = useMemo(() => {
    return foods.filter((food) => {
      const catMatch = activeCategory === 'All' || food.category === activeCategory;
      const typeMatch = foodTypeFilter === 'All' || food.foodType === foodTypeFilter;
      return catMatch && typeMatch;
    });
  }, [foods, activeCategory, foodTypeFilter]);

  return (
    <div className="foods-page">
      <div className="page-header">
        <div className="container page-header-inner">
          <div>
            <span className="section-kicker">Curated Culinary Database</span>
            <h1 className="page-title">Food Catalog</h1>
            <p className="page-subtitle">
              Search dishes by name, filter across Fruits, Indian Dishes, and Grains, or log any
              serving directly to your daily tracker.
            </p>
          </div>
          {isAdmin && (
            <Link to="/admin" className="btn btn-primary btn-sm">
              + Add New Dish
            </Link>
          )}
        </div>
      </div>

      <div className="container">
        {/* Search & Filter Toolbar */}
        <div className="foods-toolbar surface-card">
          <form onSubmit={handleSearchSubmit} className="foods-search-form">
            <input
              type="search"
              className="form-control"
              placeholder="Search foods by name (e.g. Paneer, Apple, Oats)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search foods by name"
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
            {searchTerm && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleClearSearch}>
                Reset
              </button>
            )}
          </form>

          <div className="foods-filters-row">
            <div className="category-pills" role="tablist" aria-label="Food categories">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  className={`cat-pill ${activeCategory === cat ? 'is-active' : ''}`}
                  onClick={() => handleCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="type-filter-wrap">
              <label htmlFor="food-type-filter">Diet Type:</label>
              <select
                id="food-type-filter"
                className="form-control type-select"
                value={foodTypeFilter}
                onChange={(e) => setFoodTypeFilter(e.target.value)}
              >
                {availableFoodTypes.map((ft) => (
                  <option key={ft} value={ft}>
                    {ft}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-error foods-error">{error}</div>}

        {loading ? (
          <div className="spinner-wrap">
            <div className="spinner" />
            <p>Loading dishes from Nutrify catalog...</p>
          </div>
        ) : filteredFoods.length === 0 ? (
          <div className="empty-state">
            <h3>No Matching Foods Found</h3>
            <p>
              Try clearing your search or switching category filters.{' '}
              {isAdmin && 'As an admin, you can also add new dishes from the Admin Studio.'}
            </p>
            <button type="button" className="btn btn-outline-gold btn-sm" onClick={handleResetAllFilters}>
              Show All Dishes
            </button>
          </div>
        ) : (
          <div className="foods-grid">
            {filteredFoods.map((food) => (
              <article key={food._id} className="food-card surface-card">
                <div className="food-card-media">
                  <FoodImage src={food.image} alt={food.name} />
                  <span className="badge badge-gold food-card-cat">{food.category}</span>
                  <span className="badge badge-orange food-card-kcal">{food.calories} kcal</span>
                </div>

                <div className="food-card-body">
                  <div className="food-card-top">
                    <h3 className="display-heading">{food.name}</h3>
                    <span className="food-type-tag">{food.foodType}</span>
                  </div>

                  <p className="food-serving-line">
                    Serving: {food.servingSize} {food.servingUnit}
                  </p>

                  <div className="food-macro-mini">
                    <div>
                      <span>Protein</span>
                      <strong>{food.protein}g</strong>
                    </div>
                    <div>
                      <span>Carbs</span>
                      <strong>{food.carbs}g</strong>
                    </div>
                    <div>
                      <span>Fats</span>
                      <strong>{food.fats}g</strong>
                    </div>
                    <div>
                      <span>Fiber</span>
                      <strong>{food.fiber}g</strong>
                    </div>
                  </div>

                  <div className="food-card-actions">
                    <Link
                      to={`/foods/${food._id}`}
                      state={{ food }}
                      className="btn btn-outline-gold btn-sm"
                    >
                      Details
                    </Link>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setSelectedFoodForLog(food)}
                    >
                      + Log Meal
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedFoodForLog && (
        <LogMealModal
          food={selectedFoodForLog}
          onClose={() => setSelectedFoodForLog(null)}
        />
      )}
    </div>
  );
}
