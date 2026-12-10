<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div class="row">
      <div class="col-xl-12">
        <div class="card custom-card">
          <div class="card-header d-flex justify-content-between">
            <h4 class="card-title">Types de facture</h4>
            <button class="btn btn-primary btn-sm" @click="ouvrirCreation">
              <i class="ri-add-line"></i> Nouveau type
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
                    <th>Type DGI</th>
                    <th>Taxable</th>
                    <th>Actif</th>
                    <th style="width: 120px;" class="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(type, index) in types" :key="type.id">
                    <td>{{ index + 1 }}</td>
                    <td>{{ type.code }}</td>
                    <td>{{ type.libelle }}</td>
                    <td>
                      <span v-if="type.code_dgi === 'FV'" class="badge bg-success">FV</span>
                      <span v-if="type.code_dgi === 'FA'" class="badge bg-danger">FA</span>
                      <span v-if="type.code_dgi === 'EV'" class="badge bg-info">EV</span>
                      <span v-if="type.code_dgi === 'EA'" class="badge bg-warning text-dark">EA</span>
                    </td>
                    <td>
                      <span v-if="type.taxable" class="badge bg-success">Oui</span>
                      <span v-else class="badge bg-secondary">Non</span>
                    </td>
                    <td>
                      <span v-if="type.actif" class="badge bg-success">Actif</span>
                      <span v-else class="badge bg-secondary">Inactif</span>
                    </td>
                    <td class="text-center">
                      <div class="d-inline-flex gap-1 align-items-center justify-content-center">
                        <button
                          type="button"
                          class="badge bg-primary d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Modifier"
                          v-tooltip="'Modifier'"
                          @click="ouvrirEdition(type)"
                        >
                          <i class="ri-pencil-line fs-14"></i>
                        </button>
                        <button
                          type="button"
                          class="badge bg-danger d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Supprimer"
                          v-tooltip="'Supprimer'"
                          @click="supprimer(type)"
                        >
                          <i class="ri-delete-bin-line fs-14"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="types.length === 0">
                    <td colspan="7" class="text-center text-muted">Aucun type de facture</td>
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
            <h5 class="modal-title">{{ edite ? "Modifier" : "Nouveau" }} type de facture</h5>
            <button type="button" class="btn-close" @click="fermer"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-md-6 mb-2">
                <label class="form-label">Code</label>
                <input v-model="form.code" class="form-control" />
              </div>
              <div class="col-md-6 mb-2">
                <label class="form-label">Type DGI</label>
                <SearchSelect v-model="form.code_dgi" :options="codeDgiOptions" placeholder="Rechercher un code DGI..." />
              </div>
              <div class="col-md-12 mb-2">
                <label class="form-label">Libellé</label>
                <input v-model="form.libelle" class="form-control" />
              </div>
              <div class="col-md-12 mb-2">
                <label class="form-label">Description</label>
                <textarea v-model="form.description" class="form-control"></textarea>
              </div>
              <div class="col-md-6 mb-2">
                <label class="form-label">Ordre</label>
                <input type="number" v-model.number="form.ordre" class="form-control" />
              </div>
              <div class="col-md-3 mb-2 d-flex align-items-end">
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" v-model="form.taxable" id="taxable" />
                  <label class="form-check-label" for="taxable">Taxable</label>
                </div>
              </div>
              <div class="col-md-3 mb-2 d-flex align-items-end">
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" v-model="form.actif" id="actif" />
                  <label class="form-check-label" for="actif">Actif</label>
                </div>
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
import SearchSelect from "@/components/common/SearchSelect.vue";
import axios from "axios";
import Swal from "sweetalert2";

export default {
  name: "TypesFacture",
  components: { PageHeader, SearchSelect },
  data() {
    return {
      dataToPass: { current: "Types de facture", list: ["Facturation", "Types de facture"] },
      types: [],
      modalOuvert: false,
      edite: false,
      saving: false,
      form: {
        id: null,
        code: "",
        libelle: "",
        code_dgi: "FV",
        description: "",
        taxable: true,
        actif: true,
        ordre: 0,
      },
    };
  },
  computed: {
    codeDgiOptions() {
      return [
        { value: "FV", label: "FV - Facture de vente" },
        { value: "FA", label: "FA - Facture d'avoir" },
        { value: "EV", label: "EV - Vente à l'exportation" },
        { value: "EA", label: "EA - Avoir à l'exportation" },
      ];
    },
  },
  mounted() {
    this.charger();
  },
  methods: {
    async charger() {
      try {
        const { data } = await axios.get("/api/type-factures");
        this.types = data.data || [];
      } catch (error) {
        Swal.fire("Erreur!", "Impossible de charger les types de facture.", "error");
      }
    },
    ouvrirCreation() {
      this.form = { id: null, code: "", libelle: "", code_dgi: "FV", description: "", taxable: true, actif: true, ordre: 0 };
      this.edite = false;
      this.modalOuvert = true;
    },
    ouvrirEdition(type) {
      this.form = { id: type.id, ...type };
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
          await axios.put(`/api/type-factures/${this.form.id}`, {
            code: this.form.code,
            libelle: this.form.libelle,
            code_dgi: this.form.code_dgi,
            description: this.form.description,
            taxable: this.form.taxable,
            actif: this.form.actif,
            ordre: this.form.ordre,
          });
        } else {
          await axios.post("/api/type-factures", {
            code: this.form.code,
            libelle: this.form.libelle,
            code_dgi: this.form.code_dgi,
            description: this.form.description,
            taxable: this.form.taxable,
            actif: this.form.actif,
            ordre: this.form.ordre,
          });
        }
        Swal.fire("Succès!", "Type de facture enregistré.", "success");
        this.fermer();
        await this.charger();
      } catch (error) {
        Swal.fire("Erreur!", error.response?.data?.message || "Enregistrement impossible.", "error");
      } finally {
        this.saving = false;
      }
    },
    async supprimer(type) {
      const confirmation = await Swal.fire({
        title: "Confirmer la suppression ?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui",
        cancelButtonText: "Annuler",
      });
      if (!confirmation.isConfirmed) return;
      try {
        await axios.delete(`/api/type-factures/${type.id}`);
        Swal.fire("Supprimé!", "Type supprimé.", "success");
        await this.charger();
      } catch (error) {
        Swal.fire("Erreur!", error.response?.data?.message || "Suppression impossible.", "error");
      }
    },
  },
};
</script>