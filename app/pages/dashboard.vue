<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
    </div>

    <template v-else>
      <!-- KPIs -->
      <div class="row g-3">
        <div v-for="kpi in kpis" :key="kpi.label" class="col-6 col-md-4 col-xl-2">
          <div class="card custom-card h-100">
            <div class="card-body">
              <div class="rf-kpi">
                <div class="rf-kpi-icon" :style="`background:${kpi.bg};color:${kpi.color};`">
                  <i :class="kpi.icon"></i>
                </div>
                <div>
                  <div class="rf-kpi-value">{{ kpi.value }}</div>
                  <div class="rf-kpi-label">{{ kpi.label }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-3 mt-1">
        <!-- Évolution mensuelle -->
        <div class="col-xl-8">
          <div class="card custom-card h-100">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h5 class="card-title mb-0">Évolution du chiffre d'affaires (6 derniers mois)</h5>
              <span class="badge bg-primary-transparent">Montant TTC</span>
            </div>
            <div class="card-body">
              <div class="rf-chart">
                <div v-for="m in monthly" :key="m.mois" class="rf-bar-wrap">
                  <div
                    class="rf-bar"
                    :style="{ height: barHeight(m.total) + '%' }"
                    :title="formatMontant(m.total)"
                  ></div>
                  <div class="rf-bar-label">{{ m.mois }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Normalisation des factures -->
        <div class="col-xl-4">
          <div class="card custom-card h-100">
            <div class="card-header">
              <h5 class="card-title mb-0">Normalisation des factures</h5>
            </div>
            <div class="card-body">
              <div class="d-flex justify-content-between mb-3">
                <span><span class="rf-legend-dot" style="background:#16a34a"></span>Normalisées</span>
                <strong>{{ normalisations.normalisee || 0 }}</strong>
              </div>
              <div class="d-flex justify-content-between mb-3">
                <span><span class="rf-legend-dot" style="background:#f59e0b"></span>Non normalisées</span>
                <strong>{{ normalisations.non_normalisee || 0 }}</strong>
              </div>
              <div class="d-flex justify-content-between mb-4">
                <span><span class="rf-legend-dot" style="background:#6b7280"></span>Avoirs</span>
                <strong>{{ normalisations.avoir || 0 }}</strong>
              </div>

              <div class="progress-stacked" style="height: 12px; display: flex; border-radius: 8px; overflow: hidden;">
                <div class="progress-bar" :style="`width:${ratio(normalisations.normalisee)}%;background:#16a34a`"></div>
                <div class="progress-bar" :style="`width:${ratio(normalisations.non_normalisee)}%;background:#f59e0b`"></div>
                <div class="progress-bar" :style="`width:${ratio(normalisations.avoir)}%;background:#6b7280`"></div>
              </div>

              <hr />
              <div class="d-flex justify-content-between">
                <span class="text-muted">Chiffre d'affaires total</span>
                <strong>{{ formatMontant(totaux.ca_ttc) }}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Dernières factures -->
      <div class="row g-3 mt-1">
        <div class="col-12">
          <div class="card custom-card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h5 class="card-title mb-0">Dernières factures</h5>
              <NuxtLink to="/factures" class="btn btn-sm btn-primary">Voir toutes les factures</NuxtLink>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-bordered text-nowrap align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Référence</th>
                      <th>Client</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Total TTC</th>
                      <th>Statut</th>
                      <th class="text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="f in recentes" :key="f.id">
                      <td>{{ f.reference || "-" }}</td>
                      <td>{{ nomClient(f) }}</td>
                      <td>{{ f.typeFacture?.libelle || "-" }}</td>
                      <td>{{ formatDate(f.date_emission) }}</td>
                      <td>{{ formatMontant(f.montant_ttc) }}</td>
                      <td>
                        <span class="badge" :class="badgeStatutFacture(f)">
                          {{ libelleStatutFacture(f) }}
                        </span>
                      </td>
                      <td class="text-center">
                        <NuxtLink
                          :to="`/voirfacture?id=${f.id}`"
                          class="badge bg-primary d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Voir la facture"
                          v-tooltip="'Voir la facture'"
                        >
                          <i class="ri-eye-line fs-14"></i>
                        </NuxtLink>
                      </td>
                    </tr>
                    <tr v-if="recentes.length === 0">
                      <td colspan="7" class="text-center text-muted py-3">Aucune facture</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import PageHeader from "@/components/common/pageheader.vue";
import axios from "axios";
import Swal from "sweetalert2";

export default {
  name: "Dashboard",
  components: { PageHeader },
  data() {
    return {
      dataToPass: { current: "Tableau de bord", list: ["Accueil", "Tableau de bord"] },
      loading: true,
      totaux: {
        factures: 0,
        ca_ttc: 0,
        ca_ht: 0,
        frais_gestion: 0,
        clients: 0,
        articles: 0,
        normalisations: 0,
      },
      normalisations: { normalisee: 0, non_normalisee: 0, avoir: 0 },
      monthly: [],
      recentes: [],
    };
  },
  computed: {
    kpis() {
      return [
        { label: "Factures", value: this.totaux.factures || 0, icon: "ri-file-list-3-line", bg: "#e0edff", color: "#2563eb" },
        { label: "CA TTC", value: this.formatMontant(this.totaux.ca_ttc), icon: "ri-money-dollar-circle-line", bg: "#dcfce7", color: "#16a34a" },
        { label: "CA HT", value: this.formatMontant(this.totaux.ca_ht), icon: "ri-wallet-3-line", bg: "#e0f2fe", color: "#0284c7" },
        { label: "Frais gestion", value: this.formatMontant(this.totaux.frais_gestion), icon: "ri-percent-line", bg: "#fef3c7", color: "#d97706" },
        { label: "Clients", value: this.totaux.clients || 0, icon: "ri-user-3-line", bg: "#f3e8ff", color: "#7c3aed" },
        { label: "Normalisations", value: this.totaux.normalisations || 0, icon: "ri-shield-check-line", bg: "#ffe4e6", color: "#e11d48" },
      ];
    },
    maxMonthly() {
      return Math.max(...this.monthly.map((m) => Number(m.total) || 0), 0);
    },
    totalNormalisation() {
      return (
        (this.normalisations.normalisee || 0) +
        (this.normalisations.non_normalisee || 0) +
        (this.normalisations.avoir || 0)
      );
    },
  },
  mounted() {
    this.charger();
  },
  methods: {
    async charger() {
      this.loading = true;
      try {
        const { data } = await axios.get("/api/dashboard");
        const payload = data.data || {};
        this.totaux = payload.totaux || this.totaux;
        this.normalisations = payload.normalisations || this.normalisations;
        this.monthly = payload.monthly || [];
        this.recentes = (payload.recentes || []).slice(0, 5);
      } catch (error) {
        Swal.fire("Erreur!", "Impossible de charger le tableau de bord.", "error");
      } finally {
        this.loading = false;
      }
    },
    barHeight(total) {
      const value = Number(total) || 0;
      if (!this.maxMonthly) return 0;
      return Math.max(Math.round((value / this.maxMonthly) * 100), value > 0 ? 4 : 0);
    },
    ratio(count) {
      if (!this.totalNormalisation) return 0;
      return Math.round(((Number(count) || 0) / this.totalNormalisation) * 100);
    },
    nomClient(facture) {
      const client = facture.client;
      if (!client) return "-";
      return (
        client.client_moral?.raison_sociale ||
        `${client.client_physique?.nom || ""} ${client.client_physique?.prenoms || ""}`.trim() ||
        "-"
      );
    },
    formatMontant(montant) {
      return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Number(montant || 0));
    },
    formatDate(date) {
      if (!date) return "-";
      return new Date(date).toLocaleDateString("fr-FR");
    },
    statutFacture(facture) {
      if (facture.titre === "FACTURE D'AVOIR" || facture.statut === "annulee") {
        return "avoir";
      }
      if (facture.normalisation === "confirmee") {
        return "normalisee";
      }
      return "non_normalisee";
    },
    libelleStatutFacture(facture) {
      return {
        avoir: "Avoir",
        normalisee: "Normalisée",
        non_normalisee: "Non normalisée",
      }[this.statutFacture(facture)];
    },
    badgeStatutFacture(facture) {
      return {
        avoir: "bg-secondary",
        normalisee: "bg-success",
        non_normalisee: "bg-warning text-white",
      }[this.statutFacture(facture)];
    },
  },
};
</script>
