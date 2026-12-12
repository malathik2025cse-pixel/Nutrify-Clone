import api, { extractErrorMessage } from './api';
import { formatDateForBackendStorage } from '../utils/dateUtils';

export async function addFoodTrack({ UserId, foodId, isoDate, quantity }) {
  const payload = {
    UserId,
    foodId,
    date: formatDateForBackendStorage(isoDate),
    quantity: Number(quantity),
  };

  try {
    const response = await api.post('/api/tracks/addfoodTrack', payload);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Unable to log food to your tracker.'));
  }
}

export async function getMyTracksByUserId(userId) {
  try {
    const response = await api.get(`/api/tracks/mytrack/${userId}`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Unable to fetch your tracking history.'));
  }
}

export async function getMyTracksByDate(userId, isoDate) {
  try {
    const response = await api.get(`/api/tracks/mytrack/${userId}/${isoDate}`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Unable to fetch tracked meals for that date.'));
  }
}
