<template>
  <header class="app-header">
    <div class="main-header-container container-fluid">
      <div class="header-content-left">
        <div class="header-element">
          <div class="horizontal-logo">
            <NuxtLink to="/dashboard" class="header-logo">
              <span class="fw-bold fs-18" style="color: #0d6efd">ResitFacturation</span>
            </NuxtLink>
          </div>
        </div>
        <div class="header-element">
          <a
            @click.prevent="toggleSidebar"
            aria-label="Réduire ou ouvrir le menu"
            :title="isCollapsed ? 'Ouvrir le menu' : 'Réduire le menu'"
            :aria-expanded="!isCollapsed"
            class="sidemenu-toggle header-link animated-arrow hor-toggle horizontal-navtoggle"
            href="javascript:void(0);"
          >
            <span></span>
          </a>
        </div>
      </div>
      <div class="header-content-right d-flex align-items-center gap-3">
        <div class="header-element d-none d-md-flex align-items-center">
          <span class="text-muted small">Facturation normalisée DGI</span>
        </div>
        <div v-if="userName" class="header-element d-none d-sm-flex align-items-center gap-2">
          <span class="badge bg-primary-transparent text-primary fw-semibold px-2 py-1">
            <i class="ri-user-line me-1"></i>{{ userName }}
          </span>
        </div>
        <div class="header-element">
          <button
            type="button"
            class="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
            title="Déconnexion"
            @click="seDeconnecter"
          >
            <i class="ri-logout-box-r-line"></i>
            <span class="d-none d-sm-inline">Déconnexion</span>
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
import axios from "axios";

export default {
  name: "AppHeader",
  data() {
    return {
      isCollapsed: false,
      userName: "",
    };
  },
  mounted() {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("rf_sidebar_collapsed") === "true";
      if (saved && window.innerWidth >= 992) {
        document.body.classList.add("rf-sidebar-collapsed");
        this.isCollapsed = true;
      }
      try {
        const user = JSON.parse(localStorage.getItem("rf_auth_user") || "{}");
        this.userName = user?.name || user?.email || "";
      } catch (e) {}
      window.addEventListener("rf-sidebar-state", this.syncSidebarState);
    }
  },
  beforeUnmount() {
    if (typeof window !== "undefined") {
      window.removeEventListener("rf-sidebar-state", this.syncSidebarState);
    }
  },
  methods: {
    syncSidebarState() {
      this.isCollapsed = document.body.classList.contains("rf-sidebar-collapsed");
    },
    toggleSidebar() {
      if (typeof window === "undefined") return;
      if (window.innerWidth < 992) {
        document.body.classList.toggle("rf-sidebar-mobile-open");
        return;
      }
      const collapsed = document.body.classList.toggle("rf-sidebar-collapsed");
      this.isCollapsed = collapsed;
      localStorage.setItem("rf_sidebar_collapsed", String(collapsed));
    },
    async seDeconnecter() {
      try {
        await axios.post("/api/auth/logout");
      } catch (e) {}
      if (typeof window !== "undefined") {
        localStorage.removeItem("rf_auth_token");
        localStorage.removeItem("rf_auth_user");
      }
      await this.$router.replace("/login");
    },
  },
};
</script>
