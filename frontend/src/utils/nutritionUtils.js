/**
 * Computes scaled nutrition totals from tracked entries and food definitions.
 * In Nutrify foodSchema, nutrients correspond to one serving (servingSize + servingUnit).
 * Quantity in trackSchema represents the number of servings logged (e.g. 1, 1.5, 2).
 */
export function computeEntryNutrition(food, quantity = 1) {
  const qty = Number(quantity) || 0;
  if (!food) {
    return {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      sugar: 0,
      saturatedFat: 0,
      cholesterol: 0,
      sodium: 0,
      potassium: 0,
      vitaminC: 0,
      calcium: 0,
      iron: 0,
    };
  }

  return {
    calories: (Number(food.calories) || 0) * qty,
    protein: (Number(food.protein) || 0) * qty,
    carbs: (Number(food.carbs) || 0) * qty,
    fats: (Number(food.fats) || 0) * qty,
    fiber: (Number(food.fiber) || 0) * qty,
    sugar: (Number(food.sugar) || 0) * qty,
    saturatedFat: (Number(food.saturatedFat) || 0) * qty,
    cholesterol: (Number(food.cholesterol) || 0) * qty,
    sodium: (Number(food.sodium) || 0) * qty,
    potassium: (Number(food.potassium) || 0) * qty,
    vitaminC: (Number(food.vitaminC) || 0) * qty,
    calcium: (Number(food.calcium) || 0) * qty,
    iron: (Number(food.iron) || 0) * qty,
  };
}

export function sumDailyNutrition(entries, foodMap = {}) {
  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    fiber: 0,
    sugar: 0,
    saturatedFat: 0,
    cholesterol: 0,
    sodium: 0,
    potassium: 0,
    vitaminC: 0,
    calcium: 0,
    iron: 0,
  };

  for (const item of entries || []) {
    const food = typeof item.foodId === 'object' && item.foodId !== null
      ? item.foodId
      : foodMap[item.foodId];
    const scaled = computeEntryNutrition(food, item.quantity);
    Object.keys(totals).forEach((key) => {
      totals[key] += scaled[key];
    });
  }

  return totals;
}

export function roundMetric(value, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round((Number(value) || 0) * factor) / factor;
}
