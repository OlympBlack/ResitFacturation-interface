<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div class="row">
      <div class="col-xl-12">
        <div class="card custom-card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h4 class="card-title mb-0">Liste des factures</h4>
            <nuxt-link to="/ajoutfacture" class="btn btn-primary btn-sm">
              <i class="ri-add-line me-1"></i> Nouvelle facture
            </nuxt-link>
          </div>
          <div class="card-body">
            <div class="table-responsive">
              <table class="table table-bordered text-nowrap">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Référence</th>
                    <th>Client</th>
                    <th>Type</th>
                    <th>Date émission</th>
                    <th>Total TTC</th>
                    <th>Statut</th>
                    <th style="width: 190px;">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(facture, index) in factures" :key="facture.id">
                    <td>{{ index + 1 }}</td>
                    <td>{{ facture.reference || "-" }}</td>
                    <td>{{ nomClient(facture) }}</td>
                    <td>
                      <span v-if="facture.typeFacture">{{ facture.typeFacture.libelle }}</span>
                      <span v-else>{{ facture.type_facture?.libelle || "-" }}</span>
                    </td>
                    <td>{{ formatDate(facture.date_emission || facture.created_at) }}</td>
                    <td>{{ formatMontant(facture.montant_ttc || facture.montant_total) }}</td>
                    <td>
                      <span class="badge" :class="badgeStatutFacture(facture)">
                        {{ libelleStatutFacture(facture) }}
                      </span>
                    </td>
                    <td class="text-center">
                      <div class="d-inline-flex gap-1 align-items-center justify-content-center">
                        <nuxt-link
                          :to="`/voirfacture?id=${facture.id}`"
                          class="badge bg-primary d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Voir la facture"
                          v-tooltip="'Voir la facture'"
                        >
                          <i class="ri-eye-line fs-14"></i>
                        </nuxt-link>
                        <button
                          type="button"
                          class="badge bg-success d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Télécharger le PDF"
                          v-tooltip="'Télécharger le PDF'"
                          @click="telechargerPDF(facture)"
                        >
                          <i class="ri-download-line fs-14"></i>
                        </button>
                        <button
                          v-if="statutFacture(facture) === 'non_normalisee'"
                          type="button"
                          class="badge bg-warning text-dark d-inline-flex align-items-center justify-content-center p-2 border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Normaliser la facture"
                          v-tooltip="'Normaliser la facture'"
                          @click="normaliser(facture)"
                        >
                          <i class="ri-shield-check-line fs-14"></i>
                        </button>
                        <button
                          v-if="statutFacture(facture) === 'normalisee'"
                          type="button"
                          class="badge bg-warning text-dark d-inline-flex align-items-center justify-content-center p-2 border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Annuler la normalisation"
                          v-tooltip="'Annuler la normalisation'"
                          @click="annulerNormalisation(facture)"
                        >
                          <i class="ri-shield-cross-line fs-14"></i>
                        </button>
                        <button
                          type="button"
                          class="badge bg-danger d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Supprimer la facture"
                          v-tooltip="'Supprimer la facture'"
                          @click="supprimer(facture)"
                        >
                          <i class="ri-delete-bin-line fs-14"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="factures.length === 0">
                    <td colspan="8" class="text-center text-muted py-3">Aucune facture</td>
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
  name: "Factures",
  components: { PageHeader },
  data() {
    return {
      dataToPass: { current: "Factures", list: ["Facturation", "Factures"] },
      factures: [],
    };
  },
  mounted() {
    this.charger();
  },
  methods: {
    async charger() {
      try {
        const { data } = await axios.get("/api/factures");
        this.factures = data.data?.data || data.data || [];
      } catch (error) {
        Swal.fire("Erreur!", "Impossible de charger les factures.", "error");
      }
    },
    nomClient(facture) {
      const client = facture.client;
      if (!client) return "-";
      return (
        client.client_moral?.raison_sociale ||
        `${client.client_physique?.nom || ""} ${client.client_physique?.prenoms || ""}`.trim() ||
        client.ifu ||
        "-"
      );
    },
    formatMontant(montant) {
      return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(
        Number(montant || 0)
      );
    },
    formatDate(date) {
      if (!date) return "-";
      return new Date(date).toLocaleDateString("fr-FR");
    },
    statutFacture(facture) {
      if (facture.titre === "FACTURE D'AVOIR" || facture.statut === "annulee") {
        return "avoir";
      }
      if (facture.normalisation && facture.normalisation.statut === "confirmee") {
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
        non_normalisee: "bg-warning text-dark",
      }[this.statutFacture(facture)];
    },
    async normaliser(facture) {
      const confirmation = await Swal.fire({
        title: "Normaliser la facture ?",
        text: "La facture sera soumise à la DGI pour normalisation.",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Oui, normaliser",
        cancelButtonText: "Annuler",
      });
      if (!confirmation.isConfirmed) return;
      await this.executerAction(`/api/factures/${facture.id}/normaliser`, "Facture normalisée.");
    },
    async annulerNormalisation(facture) {
      const confirmation = await Swal.fire({
        title: "Annuler la normalisation ?",
        text: "Une facture d'avoir sera émise auprès de la DGI et la facture sera annulée.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui, annuler",
        cancelButtonText: "Non",
        confirmButtonColor: "#d33",
      });
      if (!confirmation.isConfirmed) return;
      await this.executerAction(`/api/factures/${facture.id}/annuler`, "Normalisation annulée.");
    },
    async executerAction(url, succesMessage) {
      try {
        const { data } = await axios.post(url);
        if (data.success) {
          await Swal.fire("Succès!", data.message || succesMessage, "success");
        } else {
          await Swal.fire("Information", data.message || "Action terminée.", "warning");
        }
      } catch (error) {
        const message = error.response?.data?.message || "L'opération a échoué.";
        Swal.fire("Erreur!", message, "error");
      } finally {
        await this.charger();
      }
    },
    telechargerPDF(facture) {
      if (!facture) return;
      window.open(`/api/factures/${facture.id}/pdf`, "_blank");
    },
    async supprimer(facture) {
      const confirmation = await Swal.fire({
        title: "Confirmer la suppression ?",
        text: `Voulez-vous supprimer la facture "${facture.reference || facture.id}" ?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
        confirmButtonColor: "#d33",
      });
      if (!confirmation.isConfirmed) return;

      try {
        await axios.delete(`/api/factures/${facture.id}`);
        Swal.fire("Supprimé !", "La facture a été supprimée.", "success");
        await this.charger();
      } catch (error) {
        Swal.fire("Erreur", "Impossible de supprimer la facture.", "error");
      }
    },
  },
};
</script>
