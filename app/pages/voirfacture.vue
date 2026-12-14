<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div class="row">
      <div class="col-xl-12">
        <div class="card custom-card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <div>
              <h4 class="card-title mb-0">Détail de la facture</h4>
              <span v-if="facture" class="badge mt-1" :class="badgeTitre">{{ facture.titre }}</span>
            </div>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-purple text-white" @click="telechargerPDF">
                <i class="ri-download-line me-1"></i> Télécharger PDF
              </button>
              <nuxt-link to="/factures" class="btn btn-gray">
                <i class="ri-arrow-left-line me-1"></i> Liste
              </nuxt-link>
            </div>
          </div>
          <div class="card-body">
            <div v-if="loading" class="text-center py-4">
              <div class="spinner-border text-primary" role="status"></div>
            </div>
            <div v-else-if="!facture" class="alert alert-info text-center py-4">
              Aucune facture sélectionnée
            </div>
            <div v-else>
              <!-- Infos générales -->
              <div class="row g-3 mb-3">
                <div class="col-6 col-md-4 col-lg-3">
                  <small class="text-muted d-block">Référence</small>
                  <strong class="text-break">{{ facture.reference }}</strong>
                </div>
                <div class="col-6 col-md-4 col-lg-3">
                  <small class="text-muted d-block">Date d'émission</small>
                  <strong>{{ formatDate(facture.date_emission || facture.created_at) }}</strong>
                </div>
                <div class="col-6 col-md-4 col-lg-3">
                  <small class="text-muted d-block">Type</small>
                  <strong v-if="facture.typeFacture">{{ facture.typeFacture.code }} - {{ facture.typeFacture.libelle }}</strong>
                  <strong v-else>-</strong>
                </div>
                <div class="col-6 col-md-4 col-lg-3">
                  <small class="text-muted d-block">Client</small>
                  <strong class="text-break">{{ nomClient }}</strong>
                </div>
                <div class="col-6 col-md-4 col-lg-3">
                  <small class="text-muted d-block">Mode de paiement</small>
                  <strong>{{ libelleModePaiement(facture.mode_paiement) }}</strong>
                </div>
                <div class="col-6 col-md-4 col-lg-3">
                  <small class="text-muted d-block">Statut</small>
                  <span class="badge" :class="statutClasse(facture.statut)">{{ facture.statut }}</span>
                </div>
                <div class="col-6 col-md-4 col-lg-3">
                  <small class="text-muted d-block">Type AIB</small>
                  <strong v-if="facture.typeAib">{{ facture.typeAib.libelle }} ({{ facture.taux_aib }}%)</strong>
                  <strong v-else>Aucun</strong>
                </div>
                <div class="col-6 col-md-4 col-lg-3">
                  <small class="text-muted d-block">Intitulé</small>
                  <strong class="text-break">{{ facture.objet || "-" }}</strong>
                </div>
                <div v-if="facture.reference_origine" class="col-12">
                  <small class="text-muted d-block">Référence d'origine (avoir)</small>
                  <strong>{{ facture.reference_origine }}</strong>
                </div>
              </div>

              <hr />

              <!-- Lignes -->
              <h5>Lignes de facture</h5>
              <div class="table-responsive">
                <table class="table table-bordered align-middle">
                  <thead class="table-light">
                    <tr>
                      <th>#</th>
                      <th>Désignation</th>
                      <th class="text-center">Qté</th>
                      <th>Unité</th>
                      <th class="text-end">P.U. TTC</th>
                      <th class="text-end">Montant HT</th>
                      <th class="text-end">TVA</th>
                      <th class="text-end">Total TTC</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(ligne, index) in facture.lignes" :key="ligne.id">
                      <td>{{ index + 1 }}</td>
                      <td>{{ ligne.designation }}</td>
                      <td class="text-center">{{ formatQte(ligne.quantite) }}</td>
                      <td>{{ ligne.unite }}</td>
                      <td class="text-end">{{ formatMontant(ligne.prix_unitaire) }}</td>
                      <td class="text-end">{{ formatMontant(ligne.montant_ht) }}</td>
                      <td class="text-end">{{ formatMontant(ligne.montant_tva) }}</td>
                      <td class="text-end fw-bold">{{ formatMontant(ligne.montant_ttc) }}</td>
                    </tr>
                    <tr v-if="facture.lignes.length === 0">
                      <td colspan="8" class="text-center text-muted">Aucune ligne</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Totaux -->
              <div class="row justify-content-end mt-3">
                <div class="col-12 col-md-7 col-lg-5">
                  <div class="card mb-0">
                    <div class="card-body py-3">
                      <div class="d-flex justify-content-between py-1">
                        <span>Total HT</span><span>{{ formatMontant(facture.montant_ht) }}</span>
                      </div>
                      <div class="d-flex justify-content-between py-1">
                        <span>TVA</span><span>{{ formatMontant(facture.tva) }}</span>
                      </div>
                      <div v-if="Number(facture.montant_aib) > 0" class="d-flex justify-content-between py-1">
                        <span>AIB ({{ facture.taux_aib }}%)</span><span>{{ formatMontant(facture.montant_aib) }}</span>
                      </div>
                      <div class="d-flex justify-content-between py-1 border-top mt-1 pt-2 fw-bold">
                        <span>Total TTC</span><span>{{ formatMontant(facture.montant_total) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Panneau DGI -->
              <hr class="my-4" />
              <h5>Normalisation DGI (e-MCF)</h5>

              <div v-if="norm && norm.statut === 'confirmee'" class="row g-3 align-items-center">
                <div class="col-12 col-md-4 col-lg-3 text-center">
                  <img v-if="norm.qr_svg" :src="norm.qr_svg" alt="QR Code DGI" width="140" height="140" class="border rounded p-1" />
                </div>
                <div class="col-12 col-md-8 col-lg-9">
                  <div class="row g-2">
                    <div class="col-12 col-sm-6"><small class="text-muted d-block">Code MECeF/DGI</small><strong class="text-break">{{ norm.code_meccef_dgi }}</strong></div>
                    <div class="col-6 col-sm-3"><small class="text-muted d-block">NIM</small><strong>{{ norm.e_mcf_nim }}</strong></div>
                    <div class="col-6 col-sm-3"><small class="text-muted d-block">Compteur</small><strong>{{ norm.counters }}</strong></div>
                    <div class="col-12 col-sm-6"><small class="text-muted d-block">Date/heure DGI</small><strong>{{ norm.dgi_datetime }}</strong></div>
                    <div class="col-12 col-sm-6"><small class="text-muted d-block">Environnement</small><strong>{{ norm.environnement }}</strong></div>
                  </div>
                  <div v-if="!estAvoir" class="mt-3">
                    <button class="btn btn-danger btn-sm" :disabled="actionEnCours" @click="emettreAvoir">
                      <span v-if="actionEnCours" class="spinner-border spinner-border-sm me-1"></span>
                      Annuler la normalisation
                    </button>
                  </div>
                  <div v-else class="mt-3">
                    <span class="badge bg-secondary">Facture annulée — facture d'avoir émise</span>
                  </div>
                </div>
              </div>

              <div v-else-if="norm && norm.statut === 'en_attente'" class="alert alert-warning d-flex flex-wrap justify-content-between align-items-center gap-2">
                <span>Facture soumise à la DGI, en attente de confirmation.</span>
                <div class="d-flex gap-2">
                  <button class="btn btn-success btn-sm" :disabled="actionEnCours" @click="confirmer">Confirmer</button>
                  <button class="btn btn-outline-danger btn-sm" :disabled="actionEnCours" @click="annulerAttente">Annuler la demande</button>
                </div>
              </div>

              <div v-else-if="norm" class="alert alert-danger">
                <strong>Échec de normalisation ({{ norm.statut }})</strong>
                <div v-if="norm.error_code || norm.error_desc" class="small mt-1">
                  {{ norm.error_code }} — {{ norm.error_desc }}
                </div>
                <button class="btn btn-primary btn-sm mt-2" :disabled="actionEnCours" @click="normaliser">Réessayer</button>
              </div>

              <div v-else class="alert alert-light border d-flex justify-content-between align-items-center">
                <span>Aucune normalisation effectuée pour cette facture.</span>
                <button class="btn btn-primary btn-sm" :disabled="actionEnCours" @click="normaliser">
                  <span v-if="actionEnCours" class="spinner-border spinner-border-sm me-1"></span>
                  Normaliser
                </button>
              </div>

              <!-- Historique -->
              <div v-if="historique.length > 1" class="mt-4">
                <h6>Historique des tentatives</h6>
                <div class="table-responsive">
                  <table class="table table-sm table-bordered">
                    <thead class="table-light">
                      <tr><th>Tentative</th><th>Statut</th><th>Code MECeF</th><th>Compteur</th><th>Date DGI</th></tr>
                    </thead>
                    <tbody>
                      <tr v-for="h in historique" :key="h.id">
                        <td>{{ h.tentative }}</td>
                        <td><span class="badge" :class="badgeStatut(h.statut)">{{ h.statut }}</span></td>
                        <td>{{ h.code_meccef_dgi || "-" }}</td>
                        <td>{{ h.counters || "-" }}</td>
                        <td>{{ h.dgi_datetime || "-" }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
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
  name: "VoirFacture",
  components: { PageHeader },
  data() {
    return {
      dataToPass: { current: "Détail facture", list: ["Facturation", "Factures"] },
      facture: null,
      loading: true,
      actionEnCours: false,
    };
  },
  computed: {
    norm() {
      return this.facture?.derniereNormalisation || null;
    },
    historique() {
      return this.facture?.normalisations || [];
    },
    estAvoir() {
      return this.facture?.titre === "FACTURE D'AVOIR";
    },
    badgeTitre() {
      return {
        "FACTURE": "bg-primary",
        "FACTURE NORMALISÉE": "bg-success",
        "FACTURE D'AVOIR": "bg-secondary",
      }[this.facture?.titre] || "bg-secondary";
    },
    nomClient() {
      const client = this.facture?.client;
      if (!client) return "-";
      return (
        client.client_moral?.raison_sociale ||
        `${client.client_physique?.nom || ""} ${client.client_physique?.prenoms || ""}`.trim() ||
        "-"
      );
    },
  },
  mounted() {
    const id = this.$route.query.id || this.$route.params.id;
    if (id) {
      this.chargerFacture(id);
    } else {
      this.loading = false;
    }
  },
  methods: {
    async chargerFacture(id) {
      this.loading = true;
      try {
        const { data } = await axios.get(`/api/factures/${id}`);
        this.facture = data.data;
      } catch (error) {
        Swal.fire("Erreur!", "Impossible de charger la facture.", "error");
      } finally {
        this.loading = false;
      }
    },
    recharger() {
      if (this.facture) this.chargerFacture(this.facture.id);
    },
    async normaliser() {
      await this.executerAction(`/api/factures/${this.facture.id}/normaliser`, "Facture normalisée avec succès.");
    },
    async confirmer() {
      await this.executerAction(`/api/factures/${this.facture.id}/confirmer`, "Facture confirmée auprès de la DGI.");
    },
    async annulerAttente() {
      await this.executerAction(`/api/factures/${this.facture.id}/annuler-attente`, "Demande annulée auprès de la DGI.");
    },
    async emettreAvoir() {
      const confirmation = await Swal.fire({
        title: "Annuler la normalisation ?",
        text: "Une facture d'avoir sera émise auprès de la DGI et la normalisation sera annulée.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui, annuler la normalisation",
        cancelButtonText: "Fermer",
      });
      if (!confirmation.isConfirmed) return;
      await this.executerAction(`/api/factures/${this.facture.id}/annuler`, "Normalisation annulée avec succès.");
    },
    async executerAction(url, succesMessage) {
      this.actionEnCours = true;
      try {
        const { data } = await axios.post(url);
        const statut = data.data?.statut;
        if (data.success) {
          await Swal.fire("Succès!", data.message || succesMessage, "success");
        } else {
          await Swal.fire("Information", data.message || "Action terminée.", statut === "confirmee" ? "success" : "warning");
        }
      } catch (error) {
        const message = error.response?.data?.message || "L'opération a échoué.";
        Swal.fire("Erreur!", message, "error");
      } finally {
        this.actionEnCours = false;
        this.recharger();
      }
    },
    formatDate(date) {
      if (!date) return "-";
      return new Date(date).toLocaleDateString("fr-FR");
    },
    formatQte(q) {
      const n = Number(q || 0);
      return Number.isInteger(n) ? n : new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 3 }).format(n);
    },
    formatMontant(montant) {
      let valeur = Number(montant || 0);
      if (this.estAvoir && valeur > 0) {
        valeur = -valeur;
      }
      return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(valeur);
    },
    libelleModePaiement(mode) {
      return {
        "espèce": "Espèces",
        "virement": "Virement",
        "chèque": "Chèque",
        "carte_bancaire": "Carte bancaire",
        "mobile_money": "Mobile Money",
        "credit": "Crédit",
        "autre": "Autre",
      }[mode] || mode || "-";
    },
    statutClasse(statut) {
      return { emise: "bg-success", annulee: "bg-secondary", brouillon: "bg-warning text-dark" }[statut] || "bg-light text-dark";
    },
    badgeStatut(statut) {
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
    telechargerPDF() {
      if (!this.facture) return;
      const token = typeof window !== "undefined" ? localStorage.getItem("rf_auth_token") : "";
      const query = token ? `?token=${encodeURIComponent(token)}` : "";
      window.open(`/api/factures/${this.facture.id}/pdf${query}`, "_blank");
    },
  },
};
</script>

<style scoped>
.btn-gray {
  background-color: #e5e7eb;
  border-color: #d1d5db;
  color: #000;
}

.btn-gray:hover,
.btn-gray:focus {
  background-color: #d1d5db;
  border-color: #9ca3af;
  color: #000;
}
</style>
