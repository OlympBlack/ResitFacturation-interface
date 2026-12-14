<template>
  <aside class="app-sidebar sticky" id="sidebar">
    <div class="main-sidebar-header">
      <NuxtLink to="/dashboard" class="header-logo">
        <img src="/images/brand-logos/Logo-white.png" alt="ResitFacturation" class="rf-logo" />
        <img src="/images/brand-logos/favicon-white.png" alt="ResitFacturation" class="rf-logo-mini" />
      </NuxtLink>
    </div>
    <div class="main-sidebar" id="sidebar-scroll">
      <div class="hor-scroll">
        <nav class="main-menu-container nav nav-pills flex-column">
          <ul class="main-menu">
            <li
              v-for="item in items"
              :key="item.path"
              class="slide"
              :class="{ active: isActive(item.path) }"
            >
              <NuxtLink
                :to="item.path"
                class="side-menu__item"
                :class="{ active: isActive(item.path) }"
                :title="item.title"
                @click="closeMobileSidebar"
              >
                <i :class="`${item.icon} side-menu__icon`"></i>
                <span class="side-menu__label">{{ item.title }}</span>
              </NuxtLink>
            </li>

            <li class="slide rf-has-sub" :class="{ 'rf-active': isParamActive }">
              <ul class="rf-submenu rf-submenu-up" v-show="parametresOuvert">
                <li v-for="item in parametres" :key="item.path" class="slide">
                  <NuxtLink
                    :to="item.path"
                    class="side-menu__item"
                    :class="{ active: isActive(item.path) }"
                    :title="item.title"
                    @click="closeMobileSidebar"
                  >
                    <i :class="`${item.icon} side-menu__icon`"></i>
                    <span class="side-menu__label">{{ item.title }}</span>
                  </NuxtLink>
                </li>
              </ul>
              <a
                href="#"
                class="side-menu__item rf-submenu-toggle"
                :class="{ active: isParamActive }"
                title="Paramètres"
                @click.prevent="toggleParametres"
              >
                <i class="ri-settings-3-line side-menu__icon"></i>
                <span class="side-menu__label">Paramètres</span>
                <i class="ri-arrow-up-s-line rf-submenu-arrow" :class="{ open: parametresOuvert }"></i>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </aside>
</template>

<script>
export default {
  name: "AppSidebar",
  data() {
    return {
      parametresOuvert: false,
      items: [
        { title: "Tableau de bord", path: "/dashboard", icon: "ri-dashboard-3-line" },
        { title: "Clients", path: "/clients", icon: "ri-user-3-line" },
        { title: "Factures", path: "/factures", icon: "ri-file-list-3-line" },
      ],
      parametres: [
        { title: "Types de facture", path: "/types-facture", icon: "ri-price-tag-3-line" },
        { title: "Gestion des articles", path: "/articles", icon: "ri-shopping-bag-3-line" },
        { title: "Groupes de facturation", path: "/groupes-facturation", icon: "ri-stack-line" },
        { title: "Types d'AIB", path: "/types-aib", icon: "ri-percent-line" },
      ],
    };
  },
  computed: {
    isParamActive() {
      return this.parametres.some((item) => item.path === this.$route.path);
    },
  },
  watch: {
    "$route.path"() {
      if (this.isParamActive) {
        this.parametresOuvert = true;
      }
      this.closeMobileSidebar();
    },
  },
  mounted() {
    if (this.isParamActive) {
      this.parametresOuvert = true;
    }
  },
  methods: {
    isActive(path) {
      const current = this.$route.path;
      if (path === "/dashboard") {
        return current === "/dashboard" || current === "/";
      }
      if (path === "/factures") {
        return (
          current === "/factures" ||
          current.startsWith("/voirfacture") ||
          current.startsWith("/ajoutfacture")
        );
      }
      return current === path;
    },
    toggleParametres() {
      if (typeof document !== "undefined" && document.body.classList.contains("rf-sidebar-collapsed")) {
        document.body.classList.remove("rf-sidebar-collapsed");
        localStorage.setItem("rf_sidebar_collapsed", "false");
        window.dispatchEvent(new CustomEvent("rf-sidebar-state"));
        this.parametresOuvert = true;
        return;
      }
      this.parametresOuvert = !this.parametresOuvert;
    },
    closeMobileSidebar() {
      if (typeof document !== "undefined") {
        document.body.classList.remove("rf-sidebar-mobile-open");
      }
    },
  },
};
</script>

<style scoped>
.app-sidebar .main-sidebar-header .header-logo img.rf-logo {
  height: 48px;
  width: auto;
  max-width: 90%;
  object-fit: contain;
}
</style>
