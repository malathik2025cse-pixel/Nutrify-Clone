import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import heroBanner from '../assets/images/hero-banner.jpg';
import featureCurry from '../assets/images/feature-curry.jpg';
import grainBowl from '../assets/images/grain-bowl.jpg';
import overheadCurry from '../assets/images/overhead-curry.jpg';
import './HomePage.css';

export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="home-page">
      {/* 1. HERO SECTION — Matched to Reference Composition */}
      <section className="hero-section">
        <div
          className="hero-backdrop"
          style={{ backgroundImage: `url(${heroBanner})` }}
          aria-hidden="true"
        />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="container hero-content">
          <span className="hero-eyebrow">Mindful Nutrition &amp; Culinary Intelligence</span>
          <h1 className="display-heading hero-title">
            Nourish With
            <br />
            Precision
          </h1>
          <p className="hero-subtitle">
            Track authentic Indian dishes, fresh fruits, and whole grains with full macro and
            micronutrient clarity—crafted for daily balance.
          </p>
          <div className="hero-actions">
            {isAuthenticated ? (
              <>
                <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary">
                  {isAdmin ? 'Open Admin Studio' : 'Open Dashboard'}
                </Link>
                <Link to="/foods" className="btn btn-outline-gold">
                  Explore Foods
                </Link>
                {isAdmin && (
                  <Link to="/dashboard" className="btn btn-ghost">
                    User Dashboard
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary">
                  Start Tracking
                </Link>
                <Link to="/login" className="btn btn-outline-gold">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 2. THREE-CARD CENTERPIECE — Icon Card / Photo Card / Icon Card */}
      <section className="featured-section">
        <div className="container">
          <div className="section-heading-center">
            <span className="section-kicker">Core Capabilities</span>
            <h2 className="display-heading section-title">Curated Nutrition</h2>
          </div>

          <div className="featured-three-grid">
            <article className="feature-icon-card">
              <div className="gold-circle-icon" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v18h18" />
                  <path d="M7 15l4-4 3 3 5-6" />
                </svg>
              </div>
              <h3 className="display-heading">Macro &amp; Micro Clarity</h3>
              <div className="card-divider" />
              <p>
                Every food item captures 13+ essential metrics—from protein, carbs, and fiber to
                vitamin C, calcium, iron, and potassium.
              </p>
            </article>

            <article className="feature-photo-card">
              <img
                src={featureCurry}
                alt="Spiced Indian vegetable curry in a matte dark ceramic bowl"
              />
              <div className="feature-photo-overlay">
                <span className="badge badge-gold">Indian Dishes &bull; Fruits &bull; Grains</span>
              </div>
            </article>

            <article className="feature-icon-card">
              <div className="gold-circle-icon" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 3" />
                </svg>
              </div>
              <h3 className="display-heading">Daily Meal Logging</h3>
              <div className="card-divider" />
              <p>
                Log servings by date, review historical meal timelines, and monitor your daily caloric
                balance in real time.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 3. SPLIT SHOWCASE 1 — Image Left, Editorial Text Right */}
      <section className="split-showcase-section">
        <div className="container split-grid">
          <div className="split-media-frame">
            <img
              src={grainBowl}
              alt="Wholesome spiced quinoa and grain bowl with roasted peppers and herbs"
            />
          </div>

          <div className="split-copy">
            <span className="section-kicker">Precision Daily Diary</span>
            <h2 className="display-heading split-title">Every Serving Accounted For</h2>
            <p>
              Nutrition shouldn&apos;t feel like guesswork. Nutrify connects your personal profile
              with a structured database of wholesome dishes so every meal logged automatically scales
              calories, macronutrients, and key minerals.
            </p>
            <p>
              Switch between dates to audit past intake, inspect individual serving profiles, and
              spot nutrient gaps effortlessly across your week.
            </p>
            <div className="split-cta-row">
              <Link
                to={isAuthenticated ? '/tracker' : '/register'}
                className="inline-gold-link"
              >
                {isAuthenticated ? 'Open Daily Tracker' : 'Create Free Account'} &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SPLIT SHOWCASE 2 — Text + Stacked Mini Cards Left, Overhead Bowl Right */}
      <section className="editorial-bottom-section">
        <div className="container editorial-bottom-grid">
          <div className="editorial-left">
            <span className="section-kicker">Built For Real Meals</span>
            <h2 className="display-heading split-title">Balanced Flavors, Honest Numbers</h2>
            <p className="editorial-intro">
              Explore curated categories tailored to everyday eating, backed by role-based catalog
              management and instant search.
            </p>

            <div className="mini-card-stack">
              <Link to={isAuthenticated ? '/foods?category=Indian%20Dishes' : '/login'} className="mini-feature-row">
                <img src={featureCurry} alt="Indian Dishes" className="mini-thumb" />
                <div>
                  <h4>Indian Dishes &amp; Curries</h4>
                  <p>Detailed serving macros, sodium, saturated fat, and mineral profiles.</p>
                </div>
              </Link>

              <Link to={isAuthenticated ? '/foods?category=Grains' : '/login'} className="mini-feature-row">
                <img src={grainBowl} alt="Whole Grains and Fruits" className="mini-thumb" />
                <div>
                  <h4>Whole Grains &amp; Fresh Fruits</h4>
                  <p>Compare fiber, natural sugars, vitamin C, and energy density at a glance.</p>
                </div>
              </Link>
            </div>
          </div>

          <div className="editorial-right-plate">
            <img
              src={overheadCurry}
              alt="Overhead cast iron pot of vibrant spiced tomato curry with herbs and star anise"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
