import api, { extractErrorMessage } from './api';

export async function registerUser(formData) {
  const payload = {
    name: formData.name.trim(),
    Age: Number(formData.Age),
    email: formData.email.trim().toLowerCase(),
    password: formData.password,
    height: Number(formData.height),
    weight: Number(formData.weight),
    role: formData.role || 'user',
  };

  try {
    const response = await api.post('/api/users/register', payload);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Registration failed.'));
  }
}

export async function loginUser({ email, password }) {
  try {
    const response = await api.post('/api/users/login', {
      email: email.trim().toLowerCase(),
      password,
    });
    const data = response.data;

    // Backend returns 200 with a message and no token when user is not found or password fails
    if (!data || !data.token) {
      throw new Error(data?.message || 'Invalid email or password.');
    }

    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Login failed.'));
  }
}

export async function fetchCurrentUser() {
  const response = await api.get('/api/users/me');
  return response.data;
}
