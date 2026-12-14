<template>
  <div class="rf-login-card card border-0 shadow-lg">
    <div class="card-body p-4 p-sm-5">
      <div class="text-center mb-4">
        <div class="rf-login-logo mb-3">
          <img src="/images/brand-logos/Logo-crop.png" alt="ResitFacturation" />
        </div>
        <h4 class="fw-bold mb-1" style="color: #0f172a;">Connexion</h4>
        <p class="text-muted small mb-0">Accédez à votre espace ResitFacturation</p>
      </div>

      <div v-if="errorMessage" class="alert alert-danger py-2 px-3 small d-flex align-items-center gap-2" role="alert">
        <i class="ri-error-warning-line fs-16"></i>
        <span>{{ errorMessage }}</span>
      </div>

      <form @submit.prevent="seConnecter">
        <div class="mb-3">
          <label for="login-email" class="form-label">Adresse e-mail</label>
          <div class="input-group">
            <span class="input-group-text bg-light border-end-0 text-muted">
              <i class="ri-mail-line"></i>
            </span>
            <input
              id="login-email"
              v-model.trim="email"
              type="email"
              class="form-control border-start-0"
              placeholder="admin@resitfacturation.com"
              autocomplete="email"
              required
            />
          </div>
        </div>

        <div class="mb-4">
          <label for="login-password" class="form-label">Mot de passe</label>
          <div class="input-group">
            <span class="input-group-text bg-light border-end-0 text-muted">
              <i class="ri-lock-line"></i>
            </span>
            <input
              id="login-password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              class="form-control border-start-0 border-end-0"
              placeholder="••••••••"
              autocomplete="current-password"
              required
            />
            <button
              type="button"
              class="btn btn-light border border-start-0 text-muted"
              @click="showPassword = !showPassword"
              :title="showPassword ? 'Masquer' : 'Afficher'"
            >
              <i :class="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"></i>
            </button>
          </div>
        </div>

        <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold" :disabled="loading">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          Se connecter
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ layout: "auth" });
</script>

<script>
import axios from "axios";

export default {
  name: "LoginPage",
  data() {
    return {
      email: "",
      password: "",
      showPassword: false,
      loading: false,
      errorMessage: "",
    };
  },
  methods: {
    async seConnecter() {
      this.errorMessage = "";
      this.loading = true;
      try {
        const { data } = await axios.post("/api/auth/login", {
          email: this.email,
          password: this.password,
        });
        if (data?.success && data?.token) {
          localStorage.setItem("rf_auth_token", data.token);
          localStorage.setItem("rf_auth_user", JSON.stringify(data.user || {}));
          await this.$router.replace("/dashboard");
        } else {
          this.errorMessage = data?.message || "Connexion impossible.";
        }
      } catch (error) {
        this.errorMessage =
          error.response?.data?.message || "Identifiants incorrects.";
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.rf-login-card {
  width: 100%;
  max-width: 420px;
  border-radius: 16px;
}

.rf-login-logo img {
  height: 54px;
  width: auto;
  max-width: 100%;
  object-fit: contain;
}
</style>
