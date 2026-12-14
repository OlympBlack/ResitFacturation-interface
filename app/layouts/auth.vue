<template>
  <div class="rf-auth-wrapper">
    <slot />
  </div>
</template>

<script>
export default {
  name: "AuthLayout",
};
</script>

<style scoped>
.rf-auth-wrapper {
  min-height: 100vh;
  background: linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 55%, #2563eb 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem 1rem;
}
</style>

