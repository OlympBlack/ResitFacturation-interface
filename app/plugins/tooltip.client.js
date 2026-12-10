export default defineNuxtPlugin((nuxtApp) => {
  const noop = {
    mounted() {},
    updated() {},
    unmounted() {},
  };
  nuxtApp.vueApp.directive("tooltip", noop);
});
