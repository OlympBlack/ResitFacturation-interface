<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div class="row">
      <div class="col-xl-12">
        <div class="card custom-card">
          <div class="card-header d-flex justify-content-between">
            <h4 class="card-title">Groupes de facturation</h4>
            <button class="btn btn-primary btn-sm" @click="ouvrirCreation">
              <i class="ri-add-line"></i> Nouveau
            </button>
          </div>
          <div class="card-body">
            <div class="table-responsive">
              <table class="table table-bordered">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Code</th>
                    <th>Libellé</th>
                    <th>Description</th>
                    <th>Is Taxable</th>
                    <th>Taux TVA</th>
                    <th style="width: 120px;" class="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(groupe, index) in groupes" :key="groupe.id">
                    <td>{{ index + 1 }}</td>
                    <td>{{ groupe.code }}</td>
                    <td class="fw-semibold">{{ groupe.libelle }}</td>
                    <td><small class="text-muted">{{ groupe.description || "-" }}</small></td>
                    <td>
                      <span v-if="groupe.is_taxable" class="badge bg-success">Oui</span>
                      <span v-else class="badge bg-secondary">Non</span>
                    </td>
                    <td>{{ groupe.taux_tva || 0 }}%</td>
                    <td class="text-center">
                      <div class="d-inline-flex gap-1 align-items-center justify-content-center">
                        <button
                          type="button"
                          class="badge bg-primary d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Modifier"
                          v-tooltip="'Modifier'"
                          @click="ouvrirEdition(groupe)"
                        >
                          <i class="ri-pencil-line fs-14"></i>
                        </button>
                        <button
                          type="button"
                          class="badge bg-danger d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Supprimer"
                          v-tooltip="'Supprimer'"
                          @click="supprimer(groupe)"
                        >
                          <i class="ri-delete-bin-line fs-14"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="groupes.length === 0">
                    <td colspan="7" class="text-center text-muted py-3">Aucun groupe</td>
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
            <h5 class="modal-title">{{ edite ? "Modifier" : "Nouveau groupe" }}</h5>
            <button type="button" class="btn-close" @click="fermer"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-md-6 mb-2">
                <label class="form-label">Code</label>
                <input v-model="form.code" class="form-control" />
              </div>
              <div class="col-md-6 mb-2">
                <label class="form-label">Libellé</label>
                <input v-model="form.libelle" class="form-control" />
              </div>
              <div class="col-md-12 mb-2">
                <label class="form-label">Description / Explication DGI</label>
                <textarea v-model="form.description" class="form-control" rows="3"></textarea>
              </div>
              <div class="col-md-6 mb-2">
                <label class="form-label">Is Taxable</label>
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" v-model="form.is_taxable" id="is_taxable" />
                  <label class="form-check-label" for="is_taxable">Taxable</label>
                </div>
              </div>
              <div class="col-md-6 mb-2">
                <label class="form-label">Taux TVA</label>
                <input type="number" v-model.number="form.taux_tva" class="form-control" min="0" max="100" />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-warning" @click="fermer">Annuler</button>
            <button class="btn btn-primary" @click="enregistrer" :disabled="saving">Enregistrer</button>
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
  name: "GroupesFacturation",
  components: { PageHeader },
  data() {
    return {
      dataToPass: { current: "Groupes de facturation", list: ["Facturation", "Groupes facturation"] },
      groupes: [],
      modalOuvert: false,
      edite: false,
      saving: false,
      form: {
        id: null,
        code: "",
        libelle: "",
        description: "",
        is_taxable: false,
        taux_tva: 0,
      },
    };
  },
  mounted() {
    this.charger();
  },
  methods: {
    async charger() {
      try {
        const { data } = await axios.get("/api/groupes-factures");
        this.groupes = data.data || [];
      } catch (error) {
        Swal.fire("Erreur!", "Impossible de charger les groupes.", "error");
      }
    },
    ouvrirCreation() {
      this.form = { id: null, code: "", libelle: "", description: "", is_taxable: false, taux_tva: 0 };
      this.edite = false;
      this.modalOuvert = true;
    },
    ouvrirEdition(groupe) {
      this.form = { id: groupe.id, ...groupe };
      this.edite = true;
      this.modalOuvert = true;
    },
    fermer() {
      this.modalOuvert = false;
    },
    async enregistrer() {
      this.saving = true;
      try {
        if (this.edite) {
          await axios.put(`/api/groupes-factures/${this.form.id}`, {
            code: this.form.code,
            libelle: this.form.libelle,
            description: this.form.description,
            is_taxable: this.form.is_taxable,
            taux_tva: this.form.taux_tva,
          });
        } else {
          await axios.post("/api/groupes-factures", {
            code: this.form.code,
            libelle: this.form.libelle,
            description: this.form.description,
            is_taxable: this.form.is_taxable,
            taux_tva: this.form.taux_tva,
          });
        }
        Swal.fire("Succès!", "Groupe enregistré.", "success");
        this.fermer();
        await this.charger();
      } catch (error) {
        Swal.fire("Erreur!", error.response?.data?.message || "Enregistrement impossible.", "error");
      } finally {
        this.saving = false;
      }
    },
    async supprimer(groupe) {
      const confirmation = await Swal.fire({
        title: "Confirmer la suppression ?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui",
        cancelButtonText: "Annuler",
      });
      if (!confirmation.isConfirmed) return;
      try {
        await axios.delete(`/api/groupes-factures/${groupe.id}`);
        Swal.fire("Supprimé!", "Groupe supprimé.", "success");
        await this.charger();
      } catch (error) {
        Swal.fire("Erreur!", error.response?.data?.message || "Suppression impossible.", "error");
      }
    },
  },
};
</script>