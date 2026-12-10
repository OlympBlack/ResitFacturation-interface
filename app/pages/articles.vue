<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div class="row">
      <div class="col-xl-12">
        <div class="card custom-card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h4 class="card-title mb-0">Gestion des articles (Désignations)</h4>
            <button class="btn btn-primary btn-sm" @click="ouvrirCreation">
              <i class="ri-add-line me-1"></i> Ajouter un article
            </button>
          </div>
          <div class="card-body">
            <div v-if="chargement" class="text-center py-4">
              <div class="spinner-border text-primary" role="status"></div>
            </div>

            <div v-else class="table-responsive">
              <table class="table table-bordered table-hover align-middle">
                <thead>
                  <tr>
                    <th style="width: 60px;">#</th>
                    <th>Nom (Désignation)</th>
                    <th style="width: 190px;" class="text-end">Montant par défaut (TTC)</th>
                    <th style="width: 220px;">Groupe de taxation</th>
                    <th style="width: 130px;" class="text-center">Taux TVA</th>
                    <th style="width: 110px;" class="text-center">Statut</th>
                    <th style="width: 120px;" class="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(article, index) in articles" :key="article.id">
                    <td>{{ index + 1 }}</td>
                    <td class="fw-semibold">
                      {{ article.nom }}
                      <span v-if="article.tax_group" class="badge bg-light text-primary ms-1">({{ article.tax_group }})</span>
                    </td>
                    <td class="text-end fw-bold">{{ formatMontant(article.montant) }} F CFA</td>
                    <td>
                      <span class="badge bg-primary me-1">{{ article.tax_group || "-" }}</span>
                      <small class="text-muted">{{ article.groupe?.libelle || "-" }}</small>
                    </td>
                    <td class="text-center fw-semibold">{{ article.taux_tva || 0 }} %</td>
                    <td class="text-center">
                      <span class="badge" :class="article.actif ? 'bg-success' : 'bg-danger'">
                        {{ article.actif ? "Actif" : "Inactif" }}
                      </span>
                    </td>
                    <td class="text-center">
                      <div class="d-inline-flex gap-1 align-items-center justify-content-center">
                        <button
                          type="button"
                          class="badge bg-primary d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Modifier"
                          v-tooltip="'Modifier'"
                          @click="ouvrirEdition(article)"
                        >
                          <i class="ri-pencil-line fs-14"></i>
                        </button>
                        <button
                          type="button"
                          class="badge bg-danger d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Supprimer"
                          v-tooltip="'Supprimer'"
                          @click="supprimer(article)"
                        >
                          <i class="ri-delete-bin-line fs-14"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="articles.length === 0">
                    <td colspan="7" class="text-center py-4 text-muted">
                      <i class="ri-inbox-line fs-24 d-block mb-1"></i>
                      Aucun article trouvé. Cliquez sur « Ajouter un article » pour en créer un.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" :class="{ show: modalOuvert }" :style="modalOuvert ? 'display:block' : 'display:none'">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ form.id ? "Modifier l'article" : "Ajouter un article" }}</h5>
            <button type="button" class="btn-close" @click="fermer"></button>
          </div>
          <form @submit.prevent="enregistrer">
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-md-12">
                  <label class="form-label">Nom de l'article / Désignation <span class="text-danger">*</span></label>
                  <input
                    v-model="form.nom"
                    type="text"
                    class="form-control"
                    placeholder="Ex : GESTION LOYER, HONORAIRES..."
                    required
                  />
                </div>
                <div class="col-md-12">
                  <label class="form-label">Montant (Prix unitaire TTC par défaut) <span class="text-danger">*</span></label>
                  <input
                    v-model.number="form.montant"
                    type="number"
                    step="0.01"
                    min="0"
                    class="form-control"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div class="col-md-12">
                  <label class="form-label">Groupe de taxation <span class="text-danger">*</span></label>
                  <SearchSelect
                    v-model="form.groupe_facturation_id"
                    :options="groupeOptions"
                    placeholder="Rechercher un groupe de taxation..."
                  />
                  <small class="text-muted d-block mt-1">
                    Les groupes sont gérés dans Paramètres &gt; Groupes de facturation.
                  </small>
                </div>
                <div class="col-md-12">
                  <label class="form-label">Description (optionnelle)</label>
                  <textarea
                    v-model="form.description"
                    class="form-control"
                    rows="2"
                    placeholder="Précisions supplémentaires sur cet article..."
                  ></textarea>
                </div>
                <div class="col-md-12">
                  <div class="form-check form-switch">
                    <input v-model="form.actif" class="form-check-input" type="checkbox" id="articleActif" />
                    <label class="form-check-label" for="articleActif">Article actif</label>
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" @click="fermer">Annuler</button>
              <button type="submit" class="btn btn-primary" :disabled="envoi">
                <span v-if="envoi" class="spinner-border spinner-border-sm me-1"></span>
                {{ form.id ? "Mettre à jour" : "Enregistrer" }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    <div v-if="modalOuvert" class="modal-backdrop fade show"></div>
  </div>
</template>

<script>
import PageHeader from "@/components/common/pageheader.vue";
import SearchSelect from "@/components/common/SearchSelect.vue";
import axios from "axios";
import Swal from "sweetalert2";

export default {
  name: "GestionArticles",
  components: { PageHeader, SearchSelect },
  data() {
    return {
      dataToPass: { current: "Gestion des articles", list: ["Paramètres", "Articles"] },
      articles: [],
      groupes: [],
      chargement: false,
      modalOuvert: false,
      envoi: false,
      form: {
        id: null,
        nom: "",
        montant: 0,
        groupe_facturation_id: "",
        tax_group: "",
        actif: true,
        description: "",
      },
    };
  },
  computed: {
    groupeOptions() {
      return this.groupes.map((g) => ({
        value: g.id,
        label: `${g.code} - ${g.libelle} (TVA: ${g.taux_tva}%)`,
      }));
    },
  },
  watch: {
    "form.groupe_facturation_id"() {
      this.onGroupeSelectionne();
    },
  },
  mounted() {
    this.chargerDonnees();
  },
  methods: {
    async chargerDonnees() {
      this.chargement = true;
      try {
        const [articlesRes, groupesRes] = await Promise.all([
          axios.get("/api/articles"),
          axios.get("/api/groupes-factures"),
        ]);
        this.articles = articlesRes.data?.data || [];
        this.groupes = groupesRes.data?.data || [];
      } catch (e) {
        Swal.fire("Erreur", "Impossible de charger les articles.", "error");
      } finally {
        this.chargement = false;
      }
    },
    formatMontant(montant) {
      return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Number(montant || 0));
    },
    ouvrirCreation() {
      const groupeDefaut =
        this.groupes.find((g) => String(g.code).toUpperCase() === "B") || this.groupes[0];
      this.form = {
        id: null,
        nom: "",
        montant: 0,
        groupe_facturation_id: groupeDefaut ? groupeDefaut.id : "",
        tax_group: groupeDefaut ? groupeDefaut.code : "B",
        actif: true,
        description: "",
      };
      this.modalOuvert = true;
    },
    ouvrirEdition(article) {
      this.form = {
        id: article.id,
        nom: article.nom,
        montant: article.montant,
        groupe_facturation_id:
          article.groupe_facturation_id ||
          this.groupes.find((g) => g.code === article.tax_group)?.id ||
          "",
        tax_group: article.tax_group,
        actif: article.actif !== undefined ? article.actif : true,
        description: article.description || "",
      };
      this.modalOuvert = true;
    },
    onGroupeSelectionne() {
      const groupe = this.groupes.find((g) => g.id === this.form.groupe_facturation_id);
      if (groupe) {
        this.form.tax_group = groupe.code;
      }
    },
    fermer() {
      this.modalOuvert = false;
      this.envoi = false;
    },
    async enregistrer() {
      this.envoi = true;
      try {
        const payload = {
          nom: this.form.nom,
          montant: this.form.montant,
          groupe_facturation_id: this.form.groupe_facturation_id,
          tax_group: this.form.tax_group,
          actif: this.form.actif,
          description: this.form.description,
        };

        if (this.form.id) {
          await axios.put(`/api/articles/${this.form.id}`, payload);
          Swal.fire("Succès", "Article mis à jour avec succès.", "success");
        } else {
          await axios.post("/api/articles", payload);
          Swal.fire("Succès", "Article créé avec succès.", "success");
        }
        this.fermer();
        await this.chargerDonnees();
      } catch (error) {
        Swal.fire(
          "Erreur",
          error.response?.data?.message || "Impossible d'enregistrer l'article.",
          "error"
        );
      } finally {
        this.envoi = false;
      }
    },
    async supprimer(article) {
      const confirmation = await Swal.fire({
        title: "Confirmer la suppression ?",
        text: `Voulez-vous supprimer l'article "${article.nom}" ?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
        confirmButtonColor: "#d33",
      });
      if (!confirmation.isConfirmed) return;

      try {
        await axios.delete(`/api/articles/${article.id}`);
        Swal.fire("Supprimé !", "L'article a été supprimé.", "success");
        await this.chargerDonnees();
      } catch (error) {
        Swal.fire("Erreur", "Impossible de supprimer l'article.", "error");
      }
    },
  },
};
</script>
