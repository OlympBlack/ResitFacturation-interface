<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div class="row">
      <div class="col-xl-12">
        <div class="card custom-card">
          <div class="card-header">
            <h5 class="card-title mb-0">Historique des normalisations DGI (e-MCF)</h5>
            <div class="ms-auto">
              <button class="btn btn-info-light btn-sm" @click="charger">
                <i class="ri-refresh-line me-1"></i> Actualiser
              </button>
            </div>
          </div>
          <div class="card-body">
            <div v-if="loading" class="text-center py-4">
              <div class="spinner-border text-primary" role="status"></div>
            </div>
            <div v-else class="table-responsive">
              <table class="table text-nowrap table-bordered">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Facture</th>
                    <th>Client</th>
                    <th>Tentative</th>
                    <th>Statut</th>
                    <th>Code MECeF</th>
                    <th>Erreur</th>
                    <th style="width: 100px;" class="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(n, index) in normalisations" :key="n.id">
                    <td>{{ index + 1 }}</td>
                    <td>{{ formatDate(n.created_at) }}</td>
                    <td>{{ n.facture?.reference || "-" }}</td>
                    <td>{{ nomClient(n) }}</td>
                    <td>{{ n.tentative }}</td>
                    <td>
                      <span class="badge" :class="badgeNormalisation(n.statut)">{{ n.statut }}</span>
                    </td>
                    <td>{{ n.code_meccef_dgi || "-" }}</td>
                    <td>
                      <span v-if="n.error_code" class="text-danger">
                        {{ n.error_code }} — {{ n.error_desc }}
                      </span>
                      <span v-else class="text-muted">-</span>
                    </td>
                    <td class="text-center">
                      <nuxt-link
                        v-if="n.facture_id"
                        :to="`/voirfacture?id=${n.facture_id}`"
                        class="badge bg-primary d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                        style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                        title="Voir la facture"
                        v-tooltip="'Voir la facture'"
                      >
                        <i class="ri-eye-line fs-14"></i>
                      </nuxt-link>
                      <span v-else class="text-muted">-</span>
                    </td>
                  </tr>
                  <tr v-if="normalisations.length === 0">
                    <td colspan="9" class="text-center text-muted py-3">Aucune normalisation</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import PageHeader from "@/components/common/pageheader.vue";
import axios from "axios";
import Swal from "sweetalert2";

export default {
  name: "HistoriqueNormalisations",
  components: { PageHeader },
  data() {
    return {
      dataToPass: { current: "Historique normalisations", list: ["Facturation", "Normalisations"] },
      normalisations: [],
      loading: false,
    };
  },
  mounted() {
    this.charger();
  },
  methods: {
    async charger() {
      this.loading = true;
      try {
        const { data } = await axios.get("/api/normalisations");
        this.normalisations = data.data || [];
      } catch (error) {
        Swal.fire("Erreur!", "Impossible de charger l'historique.", "error");
      } finally {
        this.loading = false;
      }
    },
    nomClient(n) {
      const client = n.facture?.client;
      if (!client) return "-";
      return (
        client.client_moral?.raison_sociale ||
        `${client.client_physique?.nom || ""} ${client.client_physique?.prenoms || ""}`.trim() ||
        client.ifu ||
        "-"
      );
    },
    formatDate(date) {
      if (!date) return "-";
      return new Date(date).toLocaleString("fr-FR");
    },
    badgeNormalisation(statut) {
      return {
        confirmee: "bg-success",
        en_attente: "bg-warning text-dark",
        rejetee: "bg-danger",
        ecart_totaux: "bg-danger",
        annulee: "bg-secondary",
      }[statut] || "bg-light text-dark";
    },
  },
};
</script>