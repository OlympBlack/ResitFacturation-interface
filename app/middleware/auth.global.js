export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return;

  const token = localStorage.getItem("rf_auth_token");

  if (!token && to.path !== "/login") {
    return navigateTo("/login", { replace: true });
  }

  if (token && to.path === "/login") {
    return navigateTo("/dashboard", { replace: true });
  }
});

