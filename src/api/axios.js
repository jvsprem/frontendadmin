
import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  "https://app.aquazenn.live/api";

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "ngrok-skip-browser-warning": "true"
  }
});

API.interceptors.request.use((req) => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (user?.token) {
    req.headers.Authorization = `Bearer ${user.token}`;
  }
  

  return req;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes("/auth/login");

    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem("user");
      window.location.assign("/");
    }

    return Promise.reject(error);
  }
);

export default API;
