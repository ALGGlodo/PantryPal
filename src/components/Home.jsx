import { signOut } from "firebase/auth";
import { useState, useEffect } from "react";
import { Plus, X, LogOut, ArrowRight } from "lucide-react";
import { auth } from "../firebase";
import { findRecipes } from "../api/recipe";
import { sampleRecipes } from "../data/sampleRecipe";
import CookMode from "./CookMode";

const USE_SAMPLE = true; // true = use saved sample recipes (no API points used)

const timeOptions = [15, 20, 30, 45, 60];
const formatTime = (t) => (t === 60 ? "1 hour" : `${t} min`);

function Home({ user }) {
  const name = user.displayName || "Chef";

  // ---------- State ----------
  const [ingredients, setIngredients] = useState(() => {
    const saved = localStorage.getItem("pp-ingredients");
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState("");
  const [selectedTime, setSelectedTime] = useState(() => {
    const saved = localStorage.getItem("pp-time");
    return saved ? Number(saved) : timeOptions[0];
  });
  const [recipes, setRecipes] = useState(() => {
    const saved = localStorage.getItem("pp-recipes");
    return saved ? JSON.parse(saved) : null;
  });
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [loading, setLoading] = useState(false);

  const [cooking, setCooking] = useState(false);

  // ---------- Save to localStorage ----------
  useEffect(() => {
    localStorage.setItem("pp-ingredients", JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    localStorage.setItem("pp-time", selectedTime);
  }, [selectedTime]);

  useEffect(() => {
    localStorage.setItem("pp-recipes", JSON.stringify(recipes));
  }, [recipes]);

  // ---------- Actions ----------
  const canSearch = ingredients.length > 0 && selectedTime !== null;

  const addIngredient = (e) => {
    e.preventDefault();
    const item = inputValue.trim().toLowerCase();
    if (!item || ingredients.includes(item)) return;
    setIngredients([...ingredients, item]);
    setInputValue("");
  };

  const deleteIngredient = (itemToDelete) => {
    setIngredients(ingredients.filter((item) => item !== itemToDelete));
    setRecipes(null); // Clear recipes when ingredients change
    setSelectedRecipe(null); // Clear selected recipe when ingredients change
  };

{loading && (
  <section className="recipe-list" aria-label="loading recipes" aria-busy="true" >
    {[1, 2, 3].map((n) => (
      <div className="recipe-card skeleton-card" key={n}>
        <div className="photo skeleton"></div>
        <div className="body">
          <div className="skeleton skeleton-title"></div>
          <div className="skeleton skeleton-line"></div>
          <div className="skeleton skeleton-line short"></div>
          <div className="skeleton skeleton-btn"></div>
        </div>
      </div>
    ))}
  </section>
)}

  const handleSearch = async () => {
    setLoading(true);
    try {
      const results = USE_SAMPLE
        ? sampleRecipes
        : await findRecipes(ingredients, selectedTime);
      setRecipes(results);
    } catch (error) {
      console.error("Error searching for recipes:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      {/* ---------- Header ---------- */}
      <header className="top-bar">
        <div className="brand">
          <span className="brand-name">
            Pantry<span>Pal.</span>
          </span>
        </div>

        <div className="top-bar-right">
          <button className="avatar" aria-label="Your profile">
            {name[0].toUpperCase()}
          </button>
          <button
            className="btn-signout"
            onClick={() => signOut(auth)}
            aria-label="Sign out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main>
        {/* ---------- Hero ---------- */}
        <section className="hero">
          <p className="hero-greeting">Hi, {name}!</p>
          <h1 className="hero-title">
            What's in your <em>pantry</em> today?
          </h1>
          <p className="hero-sub">
            Add what you have, pick your time, and get easy recipes.
          </p>
        </section>

        {/* ---------- Steps ---------- */}
        <div className="steps">
          <section className="step-card">
            <h2 className="step-label">
              <span className="step-num">1</span>Your ingredients
            </h2>

            <form className="ingredient-form" onSubmit={addIngredient}>
              <label htmlFor="ingredients" className="sr-only">
                Add an ingredient
              </label>
              <input
                id="ingredients"
                type="text"
                placeholder="Add an ingredient e.g. egg, rice, tomato"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <button
                type="submit"
                className="add-btn"
                aria-label="Add ingredient"
              >
                <Plus size={22} />
              </button>
            </form>

            {ingredients.length > 0 && (
              <ul className="chips">
                {ingredients.map((item) => (
                  <li key={item} className="chip">
                    {item}
                    <button
                      type="button"
                      className="chip-remove"
                      aria-label={`Remove ${item}`}
                      onClick={() => deleteIngredient(item)}
                    >
                      <X size={12} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="step-card">
            <h2 className="step-label">
              <span className="step-num">2</span>How much time?
            </h2>

            <div
              className="time-options"
              role="group"
              aria-label="Cooking time"
            >
              {timeOptions.map((time) => (
                <button
                  type="button"
                  key={time}
                  className={`time-pill ${selectedTime === time ? "active" : ""}`}
                  onClick={() => setSelectedTime(time)}
                  aria-pressed={selectedTime === time}
                >
                  {formatTime(time)}
                </button>
              ))}
            </div>
          </section>

          <button
            type="button"
            className="find-btn"
            onClick={handleSearch}
            disabled={!canSearch || loading}
          >
            {loading ? (
              "Searching..."
            ) : (
              <>
                Find Recipe <ArrowRight size={22} />
              </>
            )}
          </button>

          <p className="hint">
            {canSearch
              ? `${ingredients.length} ${ingredients.length === 1 ? "ingredient" : "ingredients"} · ${formatTime(selectedTime)}`
              : "Add at least one ingredient to start."}
          </p>
        </div>

        {/* ---------- Results ---------- */}
        {recipes && recipes.length === 0 && (
          <p className="empty-state">
            No recipes matched. Try fewer ingredients or a longer cooking time.
          </p>
        )}

        {cooking && selectedRecipe && (
          <CookMode
            recipe={selectedRecipe}
            onExit={() => setCooking(false)}
            onFinish={() => {
              setCooking(false);
              setSelectedRecipe(null);
            }}
          />
        )}

        {selectedRecipe && !cooking && (
          <section className="recipe-detail">
            <button
              type="button"
              className="back-btn"
              onClick={() => setSelectedRecipe(null)}
            >
              ← Back to recipes
            </button>

            <h2>{selectedRecipe.title}</h2>
            <p>
              {selectedRecipe.readyInMinutes} min · Serves{" "}
              {selectedRecipe.servings}
            </p>
            
            <button type="button" className="btn" onClick={() => setCooking(true)}>
              Start Cooking
            </button>

            <h3>Ingredients</h3>
              <ul>
                  {(selectedRecipe.extendedIngredients || []).map((item, index) => (
                    <li key={`${item.id}-${index}`}>{item.original}</li>
                  ))}
              </ul>

           {/* Former Ingredients list code, replaced with above code to show original ingredient text  
            <h3>Steps</h3>
            <ol>
              {(selectedRecipe.analyzedInstructions[0]?.steps || []).map(
                (step) => (
                  <li key={step.number}>{step.step}</li>
                ),
              )}
            </ol>
            */}
          </section>
        )}

        {!loading && recipes && recipes.length > 0 && !selectedRecipe && (
          <section className="recipe-list">
            {recipes.map((recipe) => {
              const have = recipe.usedIngredientCount;
              const total = have + recipe.missedIngredientCount;
              const extra = recipe.missedIngredients.length - 2;

              return (
                <article className="recipe-card" key={recipe.id}>
                  <div className="photo">
                    <img src={recipe.image} alt={recipe.title} />
                    <span className="time">{recipe.readyInMinutes} min</span>
                  </div>

                  <div className="body">
                    <h3>{recipe.title}</h3>

                    <div>
                      <div className="match-top">
                        <span>
                          <b>{have}</b> of {total} ingredients
                        </span>
                        <span>Serves {recipe.servings}</span>
                      </div>
                      <div className="bar">
                        <i style={{ width: `${(have / total) * 100}%` }}></i>
                      </div>
                    </div>

                    <div className="tags">
                      {recipe.usedIngredients.map((item) => (
                        <span className="tag have" key={`have-${item.id}`}>
                          ✓ {item.name}
                        </span>
                      ))}
                      {recipe.missedIngredients.slice(0, 2).map((item) => (
                        <span className="tag need" key={`need-${item.id}`}>
                          + {item.name}
                        </span>
                      ))}
                      {extra > 0 && (
                        <span className="tag need">+ {extra} more</span>
                      )}
                    </div>

                    <div className="foot">
                      <span className="src">
                        {recipe.sourceName} · {recipe.license}
                      </span>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => setSelectedRecipe(recipe)}
                      >
                        View Recipe
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}

export default Home;