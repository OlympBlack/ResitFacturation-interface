<template>
  <div class="page">
    <AppHeader />
    <AppSidebar />
    <div class="rf-sidebar-backdrop" @click="closeMobileSidebar"></div>
    <div class="main-content app-content">
      <div class="container-fluid">
        <slot />
      </div>
    </div>
  </div>
</template>

<script>
import AppHeader from "@/components/common/appheader.vue";
import AppSidebar from "@/components/common/appsidebar.vue";

export default {
  name: "DefaultLayout",
  components: { AppHeader, AppSidebar },
  methods: {
    closeMobileSidebar() {
      if (typeof document !== "undefined") {
        document.body.classList.remove("rf-sidebar-mobile-open");
      }
    },
  },
};
</script>
