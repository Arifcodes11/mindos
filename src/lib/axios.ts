import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL, // Define this in your .env
  withCredentials: true, // Important for cookies
});

export default api;
