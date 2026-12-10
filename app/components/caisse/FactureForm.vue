<template>
  <div class="row">
    <div class="col-xl-12">
      <div class="card custom-card">
        <div class="card-header">
          <h4 class="card-title">Nouvelle facture</h4>
        </div>
        <div class="card-body">
          <form @submit.prevent="submitFacture">
            <div class="row">
              <div class="col-md-3">
                <label class="form-label">Type de facture</label>
                <select v-model="form.type_facture_id" class="form-select" required>
                  <option value="">-- Sélectionner --</option>
                  <option v-for="type in types" :key="type.id" :value="type.id">
                    {{ type.libelle }} {{ type.code_dgi }}
                  </option>
                </select>
              </div>

              <div class="col-md-4">
                <label class="form-label">Client</label>
                <select v-model="form.client_id" class="form-select" required>
                  <option value="">-- Sélectionner --</option>
                  <option v-for="client in clients" :key="client.id">
                    {{ client.client_moral?.raison_sociale || `${client.client_physique?.nom} ${client.client_physique?.prenoms || ''}`.trim() || client.ifu || `Client #${client.id}` }}
                  </option>
                </select>
              </div>

              <div class="col-md-2">
                <label class="form-label">Année</label>
                <select v-model.number="form.exercice" class="form-select">
                  <option v-for="ex in exercices" :key="ex.id" :value="ex.annee">
                    {{ ex.annee }}
                  </option>
                </select>
              </div>

              <div class="col-md-3 mt-2">
                <label class="form-label">Objet</label>
                <input type="text" v-model="form.objet" class="form-control" placeholder="Intitulé de la facture" />
              </div>

              <div class="col-md-4 mt-2">
                <label class="form-label">Mode de paiement</label>
                <select v-model="form.mode_paiement" class="form-control form-select">
                  <option value="espèce">Espèces</option>
                  <option value="virement">Virement</option>
                  <option value="chèque">Chèque</option>
                  <option value="carte_bancaire">Carte bancaire</option>
                  <option value="mobile_money">Mobile Money</option>
                </select>
              </div>

              <div class="col-12 mt-3">
                <div class="d-flex justify-content-between align-items-center">
                  <label class="form-label mb-0">Lignes de facture</label>
                  <button type="button" class="btn btn-sm btn-primary" @click="ajouterLigne">
                    <i class="ri-add-line"></i> Ajouter un produit ou service
                  </button>
                </div>

                <div class="table-responsive mt-2">
                  <table class="table table-bordered align-middle">
                    <thead class="table-light">
                      <tr>
                        <th>Désignation</th>
                        <th style="width: 110px;" class="text-center">Qté</th>
                        <th style="width: 170px;" class="text-end">PU TTC</th>
                        <th style="width: 170px;" class="text-end">Montant TTC</th>
                        <th style="width: 50px;" class="text-center"></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(ligne, index) in form.lignes" :key="index">
                        <td>
                          <input
                            type="text"
                            v-model="ligne.designation"
                            class="form-control form-control-sm"
                            required
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.001"
                            v-model.number="ligne.quantite"
                            class="form-control form-control-sm text-center"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            v-model.number="ligne.prix_unitaire"
                            class="form-control form-control-sm text-end"
                          />
                        </td>
                        <td class="text-end fw-bold">{{ formatMontantLigne(ligne) }}</td>
                        <td class="text-center">
                          <button
                            type="button"
                            class="btn btn-sm btn-danger"
                            title="Supprimer la ligne"
                            @click="supprimerLigne(index)"
                          >
                            <i class="ri-delete-bin-line"></i>
                          </button>
                        </td>
                      </tr>
                      <tr v-if="form.lignes.length === 0">
                        <td colspan="5" class="text-center text-muted py-3">Aucune ligne de facture</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div class="col-12">
                <div class="row justify-content-end">
                  <div class="col-md-4">
                    <table class="table table-sm">
                      <tr>
                        <th>Total HT</th>
                        <td class="text-end">{{ formatMontant(totaux.montant_ht) }}</td>
                      </tr>
                      <tr>
                        <th>TVA</th>
                        <td class="text-end">{{ formatMontant(totaux.tva) }}</td>
                      </tr>
                      <tr v-if="totaux.montant_aib > 0">
                        <th>AIB ({{ form.taux_aib }}%)</th>
                        <td class="text-end">{{ formatMontant(totaux.montant_aib) }}</td>
                      </tr>
                      <tr>
                        <th>Total TTC</th>
                        <td class="text-end fw-bold">{{ formatMontant(totaux.montant_ttc) }}</td>
                      </tr>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <div class="px-4 py-3 border-top border-block-start-dashed d-sm-flex justify-content-end">
              <div class="form-buttons d-flex justify-content-end">
                <button type="button" style="margin-right: 10px" class="btn btn-warning" @click="cancelForm">
                  Annuler
                </button>
                <button type="submit" class="btn btn-primary" :disabled="submitting">Enregistrer</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      form: {
        type_facture_id: null,
        client_id: null,
        exercice: new Date().getFullYear(),
        date_emission: new Date().toISOString().slice(0, 10),
        date_echeance: "",
        objet: "",
        mode_paiement: "espèce",
        source: "externe",
        type_aib_id: null,
        taux_aib: 0.00,
        lignes: [
          {
            designation: "",
            unite: "unité",
            quantite: 1,
            prix_unitaire: 0,
            tax_group: "B",
            taux_tva: 18,
            rubrique_code: "",
          }
        ],
      },
      types: [],
      clients: [],
      submitting: false,
    };
  },
  computed: {
    totaux() {
      return this.form.lignes.reduce((acc, ligne) => {
        const ttc = (Number(ligne.prix_unitaire) || 0) * (Number(ligne.quantite) || 0);
        const taux = Number(ligne.taux_tva) || 0;
        const ht = taux > 0 ? ttc / (1 + taux / 100) : ttc;
        return {
          montant_ht: acc.montant_ht + this.arrondir(ht),
          tva: acc.tva + this.arrondir(ttc - ht),
          montant_ttc: acc.montant_ttc + this.arrondir(ttc),
        };
      }, { montant_ht: 0, tva: 0, montant_ttc: 0 });
    },
    selectedAibDescription() {
      const selected = this.types.find((a) => a.id === this.form.type_aib_id);
      return selected?.description || "";
    },
  },
  methods: {
    formatMontantLigne(ligne) {
      const ttc = (Number(ligne.prix_unitaire) || 0) * (Number(ligne.quantite) || 0);
      return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Number(ttc || 0));
    },
    arrondir(valeur) {
      return Math.round((valeur + Number.EPSILON) * 100) / 100;
    },
    async chargerReferentiels() {
      try {
        const [types, clients, exercices] = await Promise.all([
          axios.get("/api/type-factures"),
          axios.get("/api/clients/clients/all").catch(() => ({ data: { data: [] } })),
          axios.get("/api/exercices-facturation?actifs_seulement=1").catch(() => ({ data: { data: [] } })),
        ]);
        this.types = types.data.data || [];
        this.clients = (clients.data.data || []).map((c) => ({
          ...c,
          nom_complet:
            c.client_moral?.raison_sociale ||
            `${c.client_physique?.nom || ""} ${c.client_physique?.prenoms || ""}`.trim() ||
            c.ifu ||
            `Client #${c.id}`,
        }));
        this.exercices = exercices.data?.data || [];
      } catch (error) {
        // Les référentiels ne sont pas bloquants
      }
    },
    async submitFacture() {
      if (this.form.lignes.length === 0) {
        Swal.fire("Attention", "Ajoutez au moins une ligne.", "warning");
        return;
      }
      if (!this.form.type_facture_id) {
        Swal.fire("Attention", "Sélectionnez un type de facture.", "warning");
        return;
      }
      const ligneInvalide = this.form.lignes.some(
        (l) => !l.designation || Number(l.prix_unitaire) <= 0
      );
      if (ligneInvalide) {
        Swal.fire(
          "Attention",
          "Chaque ligne doit avoir une désignation et un prix unitaire supérieur à 0.",
          "warning"
        );
        return;
      }

      this.submitting = true;
      try {
        const payload = {
          source: this.form.source,
          type: "facture",
          montant: this.totaux.montant_ttc,
          date: this.form.date_emission,
          mode_paiement: this.form.mode_paiement,
          description: this.form.objet,
          type_facture:
            this.form.type_facture_id?.libelle ||
            this.form.type_facture_id?.code ||
            "standard",
          type_facture_id: this.form.type_facture_id?.id || null,
          client_id: this.form.client_id?.id || null,
          exercice: this.form.exercice,
          objet: this.form.objet,
          montant_ht: this.totaux.montant_ht,
          tva: this.totaux.tva,
          montant_ttc: this.totaux.montant_ttc,
          montant_total: this.totaux.montant_ttc,
          montant_restant: this.totaux.montant_ttc,
          date_emission: this.form.date_emission,
          date_echeance: this.form.date_echeance || null,
          type_aib_id: this.form.type_aib_id || null,
          taux_aib: this.form.taux_aib,
          montant_aib: this.totaux.montant_aib || 0,
          lignes: this.form.lignes,
        };

        const { data } = await axios.post("/api/factures", payload);
        Swal.fire("Succès!", data.message || "Facture créée.", "success");
        this.$emit("saved");
        this.cancelForm();
      } catch (error) {
        const errors = error.response?.data?.errors || {};
        const premiers = Object.values(errors)[0];
        const message =
          (Array.isArray(premiers) ? premiers[0] : premiers) ||
          error.response?.data?.message ||
          "Impossible de créer la facture.";
        Swal.fire("Erreur!", message, "error");
      } finally {
        this.submitting = false;
      }
    },
    cancelForm() {
      this.form = {
        type_facture_id: null,
        client_id: null,
        exercice: new Date().getFullYear(),
        date_emission: new Date().toISOString().slice(0, 10),
        date_echeance: "",
        objet: "",
        mode_paiement: "espèce",
        source: "externe",
        type_aib_id: null,
        taux_aib: 0.00,
        lignes: [
          {
            designation: "",
            unite: "unité",
            quantite: 1,
            prix_unitaire: 0,
            tax_group: "B",
            taux_tva: 18,
            rubrique_code: "",
          }
        ],
      };
    },
  },
};
</script>

<style scoped>
.form-label {
  font-weight: 600;
  color: #334155;
  font-size: 0.875rem;
  margin-bottom: 0.35rem;
}

.form-control,
.form-select {
  border: 1.5px solid #cbd5e1 !important;
  color: #0f172a !important;
  background-color: #ffffff !important;
  font-size: 0.9rem !important;
  border-radius: 6px !important;
  padding: 0.48rem 0.75rem !important;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-control:focus,
.form-select:focus {
  border-color: #157e6f !important;
  box-shadow: 0 0 0 0.2rem rgba(21, 126, 111, 0.2) !important;
  background-color: #ffffff !important;
  outline: none !important;
}

.form-control::placeholder {
  color: #94a3b8 !important;
}

.table {
  border-color: #cbd5e1;
}

.table thead th {
  background-color: #f8fafc;
  color: #334155;
  font-weight: 600;
  font-size: 0.85rem;
  border-bottom: 2px solid #cbd5e1;
}

.table .form-control-sm {
  padding: 0.35rem 0.5rem !important;
  font-size: 0.85rem !important;
  border: 1.5px solid #cbd5e1 !important;
  border-radius: 4px !important;
}

.table .form-control-sm:focus {
  border-color: #157e6f !important;
  box-shadow: 0 0 0 0.15rem rgba(21, 126, 111, 0.2) !important;
}

/* Multiselect - Haute visibilité */
:deep(.multiselect) {
  min-height: 40px;
}

:deep(.multiselect__tags) {
  border: 1.5px solid #cbd5e1 !important;
  border-radius: 6px !important;
  padding: 8px 40px 0 12px !important;
  min-height: 40px !important;
  background: #ffffff !important;
  transition: border-color 0.2s, box-shadow 0.2s;
}

:deep(.multiselect__placeholder) {
  color: #94a3b8 !important;
  font-size: 0.9rem !important;
  margin-bottom: 0 !important;
  padding-top: 1px !important;
}

:deep(.multiselect__single) {
  color: #0f172a !important;
  font-weight: 500 !important;
  font-size: 0.9rem !important;
  margin-bottom: 0 !important;
  padding-top: 1px !important;
}

:deep(.multiselect__input) {
  font-size: 0.9rem !important;
  color: #0f172a !important;
}

:deep(.multiselect--active .multiselect__tags) {
  border-color: #157e6f !important;
  box-shadow: 0 0 0 0.2rem rgba(21, 126, 111, 0.2) !important;
}

:deep(.multiselect__select) {
  height: 38px !important;
}

:deep(.multiselect__content-wrapper) {
  border: 1.5px solid #cbd5e1 !important;
  border-radius: 0 0 6px 6px !important;
}
</style>