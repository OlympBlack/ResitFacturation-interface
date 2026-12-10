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
                    <th>Titre</th>
                    <th>Type</th>
                    <th>Date émission</th>
                    <th>Total TTC</th>
                    <th>Normalisation</th>
                    <th>Paiement</th>
                    <th style="width: 150px;">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(facture, index) in factures" :key="facture.id">
                    <td>{{ index + 1 }}</td>
                    <td>{{ facture.reference || "-" }}</td>
                    <td>{{ nomClient(facture) }}</td>
                    <td>
                      <span class="badge" :class="badgeTitre(facture.titre)">{{ facture.titre || "FACTURE" }}</span>
                    </td>
                    <td>
                      <span v-if="facture.typeFacture">{{ facture.typeFacture.libelle }}</span>
                      <span v-else>{{ facture.type_facture?.libelle || "-" }}</span>
                    </td>
                    <td>{{ formatDate(facture.date_emission || facture.created_at) }}</td>
                    <td>{{ formatMontant(facture.montant_ttc || facture.montant_total) }}</td>
                    <td>
                      <span v-if="facture.normalisation" class="badge" :class="badgeNormalisation(facture.normalisation.statut)">
                        {{ facture.normalisation.statut }}
                      </span>
                      <span v-else class="badge bg-light text-dark">non normalisée</span>
                    </td>
                    <td>
                      <span class="badge" :class="badgeStatut(facture.statut_paiement)">
                        {{ libelleStatut(facture.statut_paiement) }}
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
                          class="badge bg-secondary d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Télécharger le PDF"
                          v-tooltip="'Télécharger le PDF'"
                          @click="telechargerPDF(facture)"
                        >
                          <i class="ri-download-line fs-14"></i>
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
                    <td colspan="10" class="text-center text-muted py-3">Aucune facture</td>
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
    badgeStatut(statut) {
      return { paye: "bg-success", partiel: "bg-warning text-dark", impaye: "bg-danger" }[statut] || "bg-secondary";
    },
    badgeTitre(titre) {
      return {
        "FACTURE": "bg-primary",
        "FACTURE NORMALISÉE": "bg-success",
        "FACTURE D'AVOIR": "bg-secondary",
      }[titre] || "bg-primary";
    },
    badgeNormalisation(statut) {
      return {
        confirmee: "bg-success",
        en_attente: "bg-warning text-dark",
        rejetee: "bg-danger",
        erreur_api: "bg-danger",
        erreur_reseau: "bg-danger",
        ecart_totaux: "bg-danger",
        annulee: "bg-secondary",
        expiree: "bg-secondary",
      }[statut] || "bg-light text-dark";
    },
    libelleStatut(statut) {
      return { paye: "Payée", partiel: "Partielle", impaye: "Impayée" }[statut] || statut || "-";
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
