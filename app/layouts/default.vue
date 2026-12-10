<template>
  <div class="page">
    <AppHeader />
    <AppSidebar />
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
};
</script>
