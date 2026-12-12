import api, { extractErrorMessage } from './api';

export async function getAllFoods() {
  try {
    const response = await api.get('/api/foods/foods');
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Unable to load food catalog.'));
  }
}

export async function searchFoodsByName(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) {
    return getAllFoods();
  }
  try {
    const response = await api.get(`/api/foods/foods/${encodeURIComponent(trimmed)}`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Unable to search foods.'));
  }
}

export async function addNewDish(foodData) {
  const payload = {
    name: foodData.name.trim(),
    category: foodData.category,
    image: foodData.image.trim(),
    servingSize: Number(foodData.servingSize),
    servingUnit: foodData.servingUnit.trim(),
    calories: Number(foodData.calories),
    protein: Number(foodData.protein),
    carbs: Number(foodData.carbs),
    fats: Number(foodData.fats),
    fiber: Number(foodData.fiber),
    sugar: Number(foodData.sugar),
    saturatedFat: Number(foodData.saturatedFat),
    cholesterol: Number(foodData.cholesterol),
    sodium: Number(foodData.sodium),
    potassium: Number(foodData.potassium),
    vitaminC: Number(foodData.vitaminC),
    calcium: Number(foodData.calcium),
    iron: Number(foodData.iron),
    foodType: foodData.foodType.trim(),
  };

  try {
    const response = await api.post('/api/foods/addNewDish', payload);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Unable to add new food dish.'));
  }
}
