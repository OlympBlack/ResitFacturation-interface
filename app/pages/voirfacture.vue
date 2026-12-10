<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div class="row">
      <div class="col-xl-12">
        <div class="card custom-card">
          <div class="card-header d-flex justify-content-between">
            <h4 class="card-title">Détail de la facture</h4>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-outline-secondary" @click="imprimer">Imprimer</button>
              <button class="btn btn-outline-secondary" @click="telechargerPDF">Télécharger PDF</button>
            </div>
          </div>
          <div class="card-body">
            <div v-if="loading" class="text-center py-4">
              <div class="spinner-border text-primary" role="status"></div>
            </div>
            <div v-else>
              <div v-if="!facture" class="alert alert-info text-center py-4">
                Aucune facture sélectionnée
              </div>

              <div v-if="facture">
                <div class="row mb-4">
                  <div class="col-6">
                    <strong>Référence :</strong> {{ facture.reference }}
                  </div>
                  <div class="col-6">
                    <strong>Date :</strong> {{ formatDate(facture.created_at) }}
                  </div>
                </div>

                <div class="row mb-4">
                  <div class="col-4">
                    <strong>Type :</strong>
                    <span v-if="facture.typeFacture">{{ facture.typeFacture.code }} - {{ facture.typeFacture.libelle }}</span>
                    <span v-else>-</span>
                  </div>
                  <div class="col-4">
                    <strong>Client :</strong>
                    <span v-if="facture.client.client_moral">{{ facture.client.client_moral.raison_sociale }}</span>
                    <span v-if="facture.client.client_physique">{{ facture.client.client_physique.nom }} {{ facture.client.client_physique.prenoms }}</span>
                    <span v-else>-</span>
                  </div>
                  <div class="col-4">
                    <strong>Exercice :</strong>
                    <span v-if="facture.exercice">{{ facture.exercice.libelle }}</span>
                    <span v-else>-</span>
                  </div>
                </div>

                <hr />

                <h5>Lignes de facture</h5>
                <div class="table-responsive">
                  <table class="table table-bordered">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Désignation</th>
                        <th>Qté</th>
                        <th>Prix HT</th>
                        <th>Taux TVA</th>
                        <th>Montant TVA</th>
                        <th>Montant TTC</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(ligne, index) in facture.lignes" :key="ligne.id">
                        <td>{{ index + 1 }}</td>
                        <td>{{ ligne.designation }}</td>
                        <td>{{ ligne.quantite }}</td>
                        <td>{{ ligne.prix_ht_format }}</td>
                        <td>{{ ligne.taux_tva }}%</td>
                        <td>{{ ligne.montant_tva_format }}</td>
                        <td>{{ ligne.montant_ttc_format }}</td>
                      </tr>
                      <tr v-if="facture.lignes.length === 0">
                        <td colspan="7" class="text-center text-muted">Aucune ligne</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <hr />

                <div class="row">
                  <div class="col-6">
                    <strong>Montant HT :</strong> {{ facture.montant_ht_format }}
                  </div>
                  <div class="col-6">
                    <strong>Montant TVA :</strong> {{ facture.montant_tva_format }}
                  </div>
                </div>
                <div class="row mt-3">
                  <div class="col-6">
                    <strong>Montant TTC :</strong> {{ facture.montant_ttc_format }}
                  </div>
                  <div class="col-6">
                    <strong>Frais de gestion :</strong> {{ facture.frais_gestion_format }}
                  </div>
                </div>

                <div v-if="facture.derniereNormalisation" class="mt-4">
                  <h6>Normalisation DGI</h6>
                  <div class="row">
                    <div class="col-4">
                      <strong>Code MECeF :</strong> {{ facture.derniereNormalisation.code_meccef_dgi || '-' }}
                    </div>
                    <div class="col-4">
                      <strong>Statut :</strong>
                      <span :class="badgeStatut(facture.derniereNormalisation.statut)">{{ facture.derniereNormalisation.statut }}</span>
                    </div>
                    <div class="col-4">
                      <strong>Date :</strong> {{ formatDate(facture.derniereNormalisation.created_at) }}
                    </div>
                  </div>
                  <div v-if="facture.derniereNormalisation.error_code" class="mt-2 text-danger small">
                    Erreur : {{ facture.derniereNormalisation.error_code }} - {{ facture.derniereNormalisation.error_desc }}
                  </div>
                </div>

                <div v-if="!facture.derniereNormalisation" class="mt-4 text-muted">
                  <small>Aucune normalisation DGI effectuée.</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <nuxt-link :to="`/factures`" class="btn btn-secondary mt-3">
      <i class="ri-arrow-left-line me-1"></i> Retour à la liste
    </nuxt-link>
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
    };
  },
  mounted() {
    const id = this.$route.query.id || this.$route.params.id;
    if (id) {
      this.chargerFacture(id);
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
    formatDate(date) {
      if (!date) return "-";
      return new Date(date).toLocaleString("fr-FR");
    },
    badgeStatut(statut) {
      return {
        confirmee: "bg-success",
        en_attente: "bg-warning text-dark",
        rejetee: "bg-danger",
        ecart_totaux: "bg-danger",
        annulee: "bg-secondary",
      }[statut] || "bg-light text-dark";
    },
    async imprimer() {
      window.print();
    },
    async telechargerPDF() {
      if (!this.facture) return;
      window.open(`/api/factures/${this.facture.id}/pdf`, "_blank");
    },
  },
};
</script>