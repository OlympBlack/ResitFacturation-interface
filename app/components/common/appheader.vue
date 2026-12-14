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
      <div class="header-content-right">
        <div class="header-element d-none d-sm-flex align-items-center">
          <span class="text-muted small">Facturation normalisée DGI</span>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  name: "AppHeader",
  data() {
    return {
      isCollapsed: false,
    };
  },
  mounted() {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("rf_sidebar_collapsed") === "true";
      if (saved && window.innerWidth >= 992) {
        document.body.classList.add("rf-sidebar-collapsed");
        this.isCollapsed = true;
      }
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
  },
};
</script>
