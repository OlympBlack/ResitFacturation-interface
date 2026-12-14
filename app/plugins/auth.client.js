import axios from "axios";

export default defineNuxtPlugin(() => {
  axios.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("rf_auth_token");
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  });

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      if (
        typeof window !== "undefined" &&
        error.response?.status === 401 &&
        !String(error.config?.url || "").includes("/auth/login")
      ) {
        localStorage.removeItem("rf_auth_token");
        localStorage.removeItem("rf_auth_user");
        if (window.location.pathname !== "/login") {
          navigateTo("/login");
        }
      }
      return Promise.reject(error);
    }
  );
});

