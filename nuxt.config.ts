import { resolve } from "node:path";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",

  devtools: { enabled: true },

  ssr: false,

  alias: {
    "@": resolve(__dirname, "app"),
    "~": resolve(__dirname, "app"),
  },

  app: {
    baseURL: "/",
    buildAssetsDir: "/_nuxt/",
    head: {
      title: "ResitFacturation",
      link: [
        { rel: "icon", type: "image/x-icon", href: "/images/brand-logos/favicon.ico" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600&display=swap",
        },
        { rel: "stylesheet", href: "/icon-fonts/RemixIcons/fonts/remixicon.css" },
        { rel: "stylesheet", href: "/icon-fonts/feather/feather.css" },
        { rel: "stylesheet", href: "/icon-fonts/bootstrap-icons/icons/font/bootstrap-icons.css" },
        { rel: "stylesheet", href: "/icon-fonts/tabler-icons/iconfont/tabler-icons.css" },
        { rel: "stylesheet", href: "/icon-fonts/line-awesome/1.3.0/css/line-awesome.css" },
        { rel: "stylesheet", href: "/icon-fonts/boxicons/css/boxicons.css" },
      ],
    },
  },

  css: [
    "@/assets/css/bootstrap.css",
    "@/assets/css/icons.css",
    "@/assets/css/styles.css",
    "@/assets/css/custom-tooltips.css",
    "@/assets/css/stock-theme.css",
    "@/assets/css/app-custom.css",
  ],

  runtimeConfig: {
    public: {
      apiBase: process.env.VITE_API_BASE_URL || "http://127.0.0.1:8000",
    },
  },

  vite: {
    server: {
      proxy: {
        "/api": {
          target: process.env.VITE_API_BASE_URL || "http://127.0.0.1:8000",
          changeOrigin: true,
          secure: false,
        },
      },
    },
    optimizeDeps: {
      include: ["axios", "sweetalert2"],
    },
  },
});
