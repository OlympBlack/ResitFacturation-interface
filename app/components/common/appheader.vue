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
            @click="toggleSidebar"
            aria-label="Toggle Sidebar"
            class="sidemenu-toggle header-link animated-arrow hor-toggle horizontal-navtoggle"
            href="javascript:void(0);"
          >
            <span></span>
          </a>
        </div>
      </div>
      <div class="header-content-right">
        <div class="header-element">
          <span class="text-muted small">Facturation normalisée DGI</span>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  name: "AppHeader",
  methods: {
    toggleSidebar() {
      document.body.classList.toggle("sidebar-toggle");
      document.body.classList.toggle("sidebar-open");
    },
  },
};
</script>
