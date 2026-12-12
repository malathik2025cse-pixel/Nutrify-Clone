import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { addNewDish, getAllFoods } from '../services/foodService';
import { useToast } from '../hooks/useToast';
import FoodImage from '../components/FoodImage';
import './AdminDashboardPage.css';

const INITIAL_DISH = {
  name: '',
  category: 'Indian Dishes',
  foodType: 'Vegetarian',
  image: '',
  servingSize: '100',
  servingUnit: 'g',
  calories: '',
  protein: '',
  carbs: '',
  fats: '',
  fiber: '',
  sugar: '',
  saturatedFat: '',
  cholesterol: '',
  sodium: '',
  potassium: '',
  vitaminC: '',
  calcium: '',
  iron: '',
};

const NUMERIC_FIELDS = [
  'servingSize',
  'calories',
  'protein',
  'carbs',
  'fats',
  'fiber',
  'sugar',
  'saturatedFat',
  'cholesterol',
  'sodium',
  'potassium',
  'vitaminC',
  'calcium',
  'iron',
];

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState(INITIAL_DISH);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [filterText, setFilterText] = useState('');

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getAllFoods();
      setFoods(list);
    } catch (err) {
      showToast(err.message || 'Unable to fetch food catalog.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const categoryCounts = useMemo(() => {
    const counts = { Fruits: 0, 'Indian Dishes': 0, Grains: 0 };
    foods.forEach((f) => {
      if (counts[f.category] !== undefined) counts[f.category] += 1;
    });
    return counts;
  }, [foods]);

  const filteredFoods = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return foods;
    return foods.filter(
      (f) =>
        f.name?.toLowerCase().includes(q) ||
        f.category?.toLowerCase().includes(q) ||
        f.foodType?.toLowerCase().includes(q)
    );
  }, [foods, filterText]);

  const updateField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim() || formData.name.trim().length < 3) {
      errors.name = 'Name must be at least 3 characters.';
    }
    if (!['Fruits', 'Indian Dishes', 'Grains'].includes(formData.category)) {
      errors.category = 'Select a valid category.';
    }
    if (!formData.foodType.trim()) {
      errors.foodType = 'Food type is required.';
    }
    if (!formData.image.trim()) {
      errors.image = 'Image URL is required.';
    }
    if (!formData.servingUnit.trim()) {
      errors.servingUnit = 'Serving unit is required.';
    }

    NUMERIC_FIELDS.forEach((field) => {
      const val = formData[field];
      const num = Number(val);
      if (val === '' || Number.isNaN(num) || num < 0) {
        errors[field] = 'Enter a valid number (>= 0).';
      } else if (field === 'servingSize' && num <= 0) {
        errors[field] = 'Serving size must be > 0.';
      }
    });

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await addNewDish(formData);
      showToast(res.message || 'New food dish added successfully!', 'success');
      setFormData(INITIAL_DISH);
      await loadCatalog();
    } catch (err) {
      setServerError(err.message || 'Failed to create dish.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div className="container page-header-inner">
          <div>
            <span className="section-kicker">Admin Privilege</span>
            <h1 className="page-title">Admin Culinary Studio</h1>
            <p className="page-subtitle">
              Publish new dishes with complete 18-field nutritional profiles directly to the food
              collection.
            </p>
          </div>
          <Link to="/foods" className="btn btn-outline-gold btn-sm">
            View Public Catalog
          </Link>
        </div>
      </div>

      <div className="container">
        {/* Category Stats Row */}
        <section className="admin-stats-row">
          <div className="surface-card admin-stat-card">
            <span>Total Dishes</span>
            <strong>{foods.length}</strong>
          </div>
          <div className="surface-card admin-stat-card">
            <span>Indian Dishes</span>
            <strong>{categoryCounts['Indian Dishes']}</strong>
          </div>
          <div className="surface-card admin-stat-card">
            <span>Fruits</span>
            <strong>{categoryCounts.Fruits}</strong>
          </div>
          <div className="surface-card admin-stat-card">
            <span>Grains</span>
            <strong>{categoryCounts.Grains}</strong>
          </div>
        </section>

        <div className="admin-grid">
          {/* Add New Dish Form */}
          <section className="surface-card admin-form-card">
            <div className="panel-head">
              <div>
                <span className="section-kicker">POST /api/foods/addNewDish</span>
                <h2 className="display-heading">Add New Food Dish</h2>
              </div>
            </div>

            {serverError && <div className="alert alert-error admin-alert">{serverError}</div>}

            <form onSubmit={handleSubmit} className="admin-form" noValidate>
              <div className="admin-form-grid-2">
                <div className="form-group">
                  <label htmlFor="dish-name" className="form-label">
                    Dish Name *
                  </label>
                  <input
                    id="dish-name"
                    type="text"
                    className={`form-control ${fieldErrors.name ? 'has-error' : ''}`}
                    placeholder="e.g. Palak Paneer"
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                  />
                  {fieldErrors.name && <span className="form-error">{fieldErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="dish-cat" className="form-label">
                    Category *
                  </label>
                  <select
                    id="dish-cat"
                    className="form-control"
                    value={formData.category}
                    onChange={(e) => updateField('category', e.target.value)}
                  >
                    <option value="Indian Dishes">Indian Dishes</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Grains">Grains</option>
                  </select>
                </div>
              </div>

              <div className="admin-form-grid-3">
                <div className="form-group">
                  <label htmlFor="dish-type" className="form-label">
                    Food Type *
                  </label>
                  <input
                    id="dish-type"
                    type="text"
                    className={`form-control ${fieldErrors.foodType ? 'has-error' : ''}`}
                    placeholder="Vegetarian / Vegan"
                    value={formData.foodType}
                    onChange={(e) => updateField('foodType', e.target.value)}
                  />
                  {fieldErrors.foodType && <span className="form-error">{fieldErrors.foodType}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="dish-size" className="form-label">
                    Serving Size *
                  </label>
                  <input
                    id="dish-size"
                    type="number"
                    min="1"
                    step="0.1"
                    className={`form-control ${fieldErrors.servingSize ? 'has-error' : ''}`}
                    placeholder="100"
                    value={formData.servingSize}
                    onChange={(e) => updateField('servingSize', e.target.value)}
                  />
                  {fieldErrors.servingSize && (
                    <span className="form-error">{fieldErrors.servingSize}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="dish-unit" className="form-label">
                    Serving Unit *
                  </label>
                  <input
                    id="dish-unit"
                    type="text"
                    className={`form-control ${fieldErrors.servingUnit ? 'has-error' : ''}`}
                    placeholder="g / ml / bowl"
                    value={formData.servingUnit}
                    onChange={(e) => updateField('servingUnit', e.target.value)}
                  />
                  {fieldErrors.servingUnit && (
                    <span className="form-error">{fieldErrors.servingUnit}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="dish-image" className="form-label">
                  Image URL *
                </label>
                <input
                  id="dish-image"
                  type="url"
                  className={`form-control ${fieldErrors.image ? 'has-error' : ''}`}
                  placeholder="https://example.com/dish-photo.jpg"
                  value={formData.image}
                  onChange={(e) => updateField('image', e.target.value)}
                />
                {fieldErrors.image && <span className="form-error">{fieldErrors.image}</span>}
              </div>

              <h3 className="admin-subhead">Macronutrients &amp; Energy</h3>
              <div className="admin-form-grid-4">
                {[
                  ['calories', 'Calories (kcal)'],
                  ['protein', 'Protein (g)'],
                  ['carbs', 'Carbs (g)'],
                  ['fats', 'Fats (g)'],
                  ['fiber', 'Fiber (g)'],
                  ['sugar', 'Sugar (g)'],
                  ['saturatedFat', 'Sat. Fat (g)'],
                  ['cholesterol', 'Cholesterol (mg)'],
                ].map(([key, label]) => (
                  <div key={key} className="form-group">
                    <label htmlFor={`dish-${key}`} className="form-label">
                      {label}
                    </label>
                    <input
                      id={`dish-${key}`}
                      type="number"
                      min="0"
                      step="0.1"
                      className={`form-control ${fieldErrors[key] ? 'has-error' : ''}`}
                      placeholder="0"
                      value={formData[key]}
                      onChange={(e) => updateField(key, e.target.value)}
                    />
                    {fieldErrors[key] && <span className="form-error">{fieldErrors[key]}</span>}
                  </div>
                ))}
              </div>

              <h3 className="admin-subhead">Minerals &amp; Vitamins</h3>
              <div className="admin-form-grid-5">
                {[
                  ['sodium', 'Sodium (mg)'],
                  ['potassium', 'Potassium (mg)'],
                  ['vitaminC', 'Vitamin C (mg)'],
                  ['calcium', 'Calcium (mg)'],
                  ['iron', 'Iron (mg)'],
                ].map(([key, label]) => (
                  <div key={key} className="form-group">
                    <label htmlFor={`dish-${key}`} className="form-label">
                      {label}
                    </label>
                    <input
                      id={`dish-${key}`}
                      type="number"
                      min="0"
                      step="0.1"
                      className={`form-control ${fieldErrors[key] ? 'has-error' : ''}`}
                      placeholder="0"
                      value={formData[key]}
                      onChange={(e) => updateField(key, e.target.value)}
                    />
                    {fieldErrors[key] && <span className="form-error">{fieldErrors[key]}</span>}
                  </div>
                ))}
              </div>

              <button type="submit" className="btn btn-primary admin-submit" disabled={submitting}>
                {submitting ? 'Publishing Dish...' : 'Publish New Dish'}
              </button>
            </form>
          </section>

          {/* Right Column: Live Catalog Preview & Backend Scope Note */}
          <aside className="admin-side-col">
            <div className="surface-card admin-catalog-card">
              <div className="panel-head">
                <div>
                  <span className="section-kicker">Database Inventory</span>
                  <h2 className="display-heading">Current Foods</h2>
                </div>
              </div>

              <input
                type="search"
                className="form-control admin-filter-input"
                placeholder="Filter catalog..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
              />

              {loading ? (
                <div className="spinner-wrap">
                  <div className="spinner" />
                </div>
              ) : filteredFoods.length === 0 ? (
                <p className="muted-note">No dishes match your filter.</p>
              ) : (
                <ul className="admin-food-list">
                  {filteredFoods.map((food) => (
                    <li key={food._id} className="admin-food-item">
                      <FoodImage src={food.image} alt={food.name} className="admin-food-thumb" />
                      <div>
                        <Link to={`/foods/${food._id}`} state={{ food }} className="admin-food-name">
                          {food.name}
                        </Link>
                        <p>
                          {food.category} &bull; {food.calories} kcal / {food.servingSize}
                          {food.servingUnit}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="surface-card admin-scope-card">
              <span className="section-kicker">Backend Scope</span>
              <h3>Available Admin Routes</h3>
              <p>
                Connected to <code>POST /api/foods/addNewDish</code> and{' '}
                <code>GET /api/foods/foods</code>. Note that the active Express router in{' '}
                <code>routes/userRoutes.js</code> does not mount a user-list endpoint, and{' '}
                <code>routes/foodRoutes.js</code> does not expose edit/delete dish endpoints.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
