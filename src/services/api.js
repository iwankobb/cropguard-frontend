import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

export async function analyzeImage(file) {
  const form = new FormData();
  form.append('image', file);
  const { data } = await axios.post(`${BASE}/predict`, form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data;
}

export async function checkHealth() {
  const { data } = await axios.get(`${BASE}/health`);
  return data;
}