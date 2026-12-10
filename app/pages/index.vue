<template>
  <div class="p-5 text-center">
    <div class="spinner-border text-primary" role="status"></div>
    <p class="mt-3 text-muted">Redirection vers le tableau de bord...</p>
  </div>
</template>

<script setup>
await navigateTo("/dashboard", { replace: true });
</script>
