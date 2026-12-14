<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div class="row">
      <div class="col-xl-12">
        <div class="card custom-card">
          <div class="card-header d-flex justify-content-between">
            <h4 class="card-title">Types d'AIB (DGI)</h4>
            <button class="btn btn-primary btn-sm" @click="ouvrirCreation">
              <i class="ri-add-line"></i> Nouveau type AIB
            </button>
          </div>
          <div class="card-body">
            <div class="table-responsive">
              <table class="table table-bordered align-middle">
                <thead>
                  <tr>
                    <th>#</th>
                    <th class="text-center">Code</th>
                    <th>Libellé</th>
                    <th class="text-center">Taux (%)</th>
                    <th class="text-center">Code DGI</th>
                    <th>Description</th>
                    <th class="text-center">Statut</th>
                    <th class="text-center">Par défaut</th>
                    <th style="width: 120px;" class="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(aib, index) in types" :key="aib.id">
                    <td>{{ index + 1 }}</td>
                    <td class="text-center">
                      <span class="badge bg-dark">{{ aib.code }}</span>
                    </td>
                    <td class="fw-semibold text-nowrap">{{ aib.libelle }}</td>
                    <td class="text-center fw-bold text-primary">{{ Number(aib.taux) }} %</td>
                    <td class="text-center">
                      <span v-if="aib.code_dgi" class="badge bg-info">{{ aib.code_dgi }}</span>
                      <span v-else class="text-muted">-</span>
                    </td>
                    <td class="text-muted fs-12">{{ aib.description || "-" }}</td>
                    <td class="text-center">
                      <span class="badge" :class="aib.actif ? 'bg-success' : 'bg-secondary'">
                        {{ aib.actif ? "Actif" : "Inactif" }}
                      </span>
                    </td>
                    <td class="text-center">
                      <span v-if="aib.par_defaut" class="badge bg-primary">Par défaut</span>
                      <span v-else class="text-muted">-</span>
                    </td>
                    <td class="text-center">
                      <div class="d-inline-flex gap-1 align-items-center justify-content-center">
                        <button
                          type="button"
                          class="badge bg-primary d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Modifier"
                          v-tooltip="'Modifier'"
                          @click="ouvrirEdition(aib)"
                        >
                          <i class="ri-pencil-line fs-14"></i>
                        </button>
                        <button
                          type="button"
                          class="badge bg-danger d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Supprimer"
                          v-tooltip="'Supprimer'"
                          @click="supprimer(aib)"
                        >
                          <i class="ri-delete-bin-line fs-14"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="types.length === 0">
                    <td colspan="9" class="text-center text-muted py-3">Aucun type AIB</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" :class="{ show: modalOuvert }" :style="modalOuvert ? 'display:block' : 'display:none'">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ edite ? "Modifier" : "Nouveau" }} type AIB</h5>
            <button type="button" class="btn-close" @click="fermer"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-md-6 mb-2">
                <label class="form-label">Code <span class="text-danger">*</span></label>
                <input v-model="form.code" class="form-control" placeholder="Ex : AIB1" maxlength="20" />
              </div>
              <div class="col-md-6 mb-2">
                <label class="form-label">Taux (%) <span class="text-danger">*</span></label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  v-model.number="form.taux"
                  class="form-control"
                />
              </div>
              <div class="col-md-12 mb-2">
                <label class="form-label">Libellé <span class="text-danger">*</span></label>
                <input v-model="form.libelle" class="form-control" placeholder="Ex : AIB 1%" />
              </div>
              <div class="col-md-12 mb-2">
                <label class="form-label">Description</label>
                <textarea v-model="form.description" class="form-control" rows="2" placeholder="Précisions..."></textarea>
              </div>
              <div class="col-md-4 mb-2">
                <label class="form-label">Ordre</label>
                <input type="number" v-model.number="form.ordre" class="form-control" />
              </div>
              <div class="col-md-4 mb-2">
                <label class="form-label d-block">Code DGI</label>
                <span class="badge" :class="codeDgiCalcule ? 'bg-info' : 'bg-secondary'">
                  {{ codeDgiCalcule || "Non transmis" }}
                </span>
                <small class="text-muted d-block mt-1 fs-11">Attribué automatiquement (A = 1 %, B = 5 %).</small>
              </div>
              <div class="col-md-2 mb-2 d-flex align-items-end">
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" v-model="form.actif" id="aibActif" />
                  <label class="form-check-label" for="aibActif">Actif</label>
                </div>
              </div>
              <div class="col-md-2 mb-2 d-flex align-items-end">
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" v-model="form.par_defaut" id="aibDefaut" />
                  <label class="form-check-label" for="aibDefaut">Défaut</label>
                </div>
              </div>
            </div>
            <div class="alert alert-light border mt-2 mb-0 py-2 fs-12">
              <i class="ri-information-line me-1"></i>
              Seuls les taux de 1 % (code A) et 5 % (code B) sont transmis à la DGI. Les autres taux
              restent calculés localement.
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-warning" @click="fermer">Annuler</button>
            <button class="btn btn-primary" @click="enregistrer" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="modalOuvert" class="modal-backdrop fade show"></div>
  </div>
</template>

<script>
import PageHeader from "@/components/common/pageheader.vue";
import axios from "axios";
import Swal from "sweetalert2";

export default {
  name: "TypesAib",
  components: { PageHeader },
  data() {
    return {
      dataToPass: { current: "Types d'AIB", list: ["Paramètres", "Types d'AIB"] },
      types: [],
      modalOuvert: false,
      edite: false,
      saving: false,
      form: this.formInitial(),
    };
  },
  computed: {
    codeDgiCalcule() {
      const taux = Number(this.form.taux) || 0;
      if (Math.abs(taux - 1) < 0.001) return "A";
      if (Math.abs(taux - 5) < 0.001) return "B";
      return null;
    },
  },
  mounted() {
    this.charger();
  },
  methods: {
    formInitial() {
      return {
        id: null,
        code: "",
        libelle: "",
        taux: 1,
        description: "",
        actif: true,
        par_defaut: false,
        ordre: 0,
      };
    },
    async charger() {
      try {
        const { data } = await axios.get("/api/types-aib");
        this.types = data.data || [];
      } catch (error) {
        Swal.fire("Erreur!", "Impossible de charger les types AIB.", "error");
      }
    },
    ouvrirCreation() {
      this.form = this.formInitial();
      this.edite = false;
      this.modalOuvert = true;
    },
    ouvrirEdition(aib) {
      this.form = {
        id: aib.id,
        code: aib.code || "",
        libelle: aib.libelle || "",
        taux: Number(aib.taux) || 0,
        description: aib.description || "",
        actif: aib.actif !== undefined ? aib.actif : true,
        par_defaut: !!aib.par_defaut,
        ordre: Number(aib.ordre) || 0,
      };
      this.edite = true;
      this.modalOuvert = true;
    },
    fermer() {
      this.modalOuvert = false;
    },
    async enregistrer() {
      if (!this.form.code || !this.form.libelle) {
        Swal.fire("Champs requis", "Le code et le libellé sont obligatoires.", "warning");
        return;
      }
      this.saving = true;
      try {
        const payload = {
          code: this.form.code,
          libelle: this.form.libelle,
          taux: Number(this.form.taux) || 0,
          code_dgi: this.codeDgiCalcule,
          description: this.form.description || null,
          actif: this.form.actif,
          par_defaut: this.form.par_defaut,
          ordre: Number(this.form.ordre) || 0,
        };
        if (this.edite) {
          await axios.put(`/api/types-aib/${this.form.id}`, payload);
        } else {
          await axios.post("/api/types-aib", payload);
        }
        Swal.fire("Succès!", "Type AIB enregistré.", "success");
        this.fermer();
        await this.charger();
      } catch (error) {
        const errors = error.response?.data?.errors;
        const message = errors
          ? Object.values(errors)[0][0]
          : error.response?.data?.message || "Enregistrement impossible.";
        Swal.fire("Erreur!", message, "error");
      } finally {
        this.saving = false;
      }
    },
    async supprimer(aib) {
      const confirmation = await Swal.fire({
        title: "Confirmer la suppression ?",
        text: `Voulez-vous supprimer le type AIB "${aib.libelle}" ?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui",
        cancelButtonText: "Annuler",
        confirmButtonColor: "#d33",
      });
      if (!confirmation.isConfirmed) return;
      try {
        await axios.delete(`/api/types-aib/${aib.id}`);
        Swal.fire("Supprimé!", "Type AIB supprimé.", "success");
        await this.charger();
      } catch (error) {
        Swal.fire("Erreur!", error.response?.data?.message || "Suppression impossible.", "error");
      }
    },
  },
};
</script>
