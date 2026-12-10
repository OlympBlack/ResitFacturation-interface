<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div class="row">
      <div class="col-xl-12">
        <div class="card custom-card">
          <div class="card-header d-flex justify-content-between">
            <h4 class="card-title">Exercices comptables</h4>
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
                    <th>Libellé</th>
                    <th>Période</th>
                    <th>Date début</th>
                    <th>Date fin</th>
                    <th style="width: 120px;" class="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(exo, index) in exercices" :key="exo.id">
                    <td>{{ index + 1 }}</td>
                    <td>{{ exo.libelle }}</td>
                    <td>{{ exo.periode }}</td>
                    <td>{{ formatDate(exo.date_debut) }}</td>
                    <td>{{ formatDate(exo.date_fin) }}</td>
                    <td class="text-center">
                      <div class="d-inline-flex gap-1 align-items-center justify-content-center">
                        <button
                          type="button"
                          class="badge bg-primary d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Modifier"
                          v-tooltip="'Modifier'"
                          @click="ouvrirEdition(exo)"
                        >
                          <i class="ri-pencil-line fs-14"></i>
                        </button>
                        <button
                          type="button"
                          class="badge bg-danger d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Supprimer"
                          v-tooltip="'Supprimer'"
                          @click="supprimer(exo)"
                        >
                          <i class="ri-delete-bin-line fs-14"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="exercices.length === 0">
                    <td colspan="6" class="text-center text-muted py-3">Aucun exercice</td>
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
            <h5 class="modal-title">{{ edite ? "Modifier" : "Nouvel exercice" }}</h5>
            <button type="button" class="btn-close" @click="fermer"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-md-6 mb-2">
                <label class="form-label">Libellé</label>
                <input v-model="form.libelle" class="form-control" />
              </div>
              <div class="col-md-6 mb-2">
                <label class="form-label">Période</label>
                <input v-model="form.periode" class="form-control" placeholder="Ex: 2024-2025" />
              </div>
              <div class="col-md-6 mb-2">
                <label class="form-label">Date début</label>
                <input type="date" v-model="form.date_debut" class="form-control" />
              </div>
              <div class="col-md-6 mb-2">
                <label class="form-label">Date fin</label>
                <input type="date" v-model="form.date_fin" class="form-control" />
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
  name: "ExercicesFacturation",
  components: { PageHeader },
  data() {
    return {
      dataToPass: { current: "Exercices comptables", list: ["Facturation", "Exercices"] },
      exercices: [],
      modalOuvert: false,
      edite: false,
      saving: false,
      form: {
        id: null,
        libelle: "",
        periode: "",
        date_debut: "",
        date_fin: "",
      },
    };
  },
  mounted() {
    this.charger();
  },
  methods: {
    async charger() {
      try {
        const { data } = await axios.get("/api/exercices-facturation");
        this.exercices = data.data || [];
      } catch (error) {
        Swal.fire("Erreur!", "Impossible de charger les exercices.", "error");
      }
    },
    ouvrirCreation() {
      this.form = { id: null, libelle: "", periode: "", date_debut: "", date_fin: "" };
      this.edite = false;
      this.modalOuvert = true;
    },
    ouvrirEdition(exo) {
      this.form = { id: exo.id, ...exo };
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
          await axios.put(`/api/exercices-facturation/${this.form.id}`, {
            libelle: this.form.libelle,
            periode: this.form.periode,
            date_debut: this.form.date_debut,
            date_fin: this.form.date_fin,
          });
        } else {
          await axios.post("/api/exercices-facturation", {
            libelle: this.form.libelle,
            periode: this.form.periode,
            date_debut: this.form.date_debut,
            date_fin: this.form.date_fin,
          });
        }
        Swal.fire("Succès!", "Exercice enregistré.", "success");
        this.fermer();
        await this.charger();
      } catch (error) {
        Swal.fire("Erreur!", error.response?.data?.message || "Enregistrement impossible.", "error");
      } finally {
        this.saving = false;
      }
    },
    async supprimer(exo) {
      const confirmation = await Swal.fire({
        title: "Confirmer la suppression ?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui",
        cancelButtonText: "Annuler",
      });
      if (!confirmation.isConfirmed) return;
      try {
        await axios.delete(`/api/exercices-facturation/${exo.id}`);
        Swal.fire("Supprimé!", "Exercice supprimé.", "success");
        await this.charger();
      } catch (error) {
        Swal.fire("Erreur!", error.response?.data?.message || "Suppression impossible.", "error");
      }
    },
  },
};
</script>