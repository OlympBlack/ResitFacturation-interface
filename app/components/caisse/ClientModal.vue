<template>
  <div v-if="modelValue">
    <div class="modal fade show rf-modal" style="display: block" tabindex="-1" role="dialog">
      <div class="modal-dialog modal-lg modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="ri-user-add-line me-1"></i>
              {{ isEdit ? "Modifier le client" : "Nouveau client" }}
            </h5>
            <button type="button" class="btn-close" @click="fermer"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="enregistrer">
              <div class="row g-3">
                <div class="col-md-4">
                  <label class="form-label">Type de client</label>
                  <select v-model="form.type" class="form-select" :disabled="isEdit">
                    <option value="physique">Personne physique</option>
                    <option value="morale">Personne morale</option>
                  </select>
                </div>

                <template v-if="form.type === 'morale'">
                  <div class="col-md-8">
                    <label class="form-label">Raison sociale <span class="text-danger">*</span></label>
                    <input v-model="form.raison_sociale" class="form-control" placeholder="Nom de l'entreprise" />
                  </div>
                </template>
                <template v-else>
                  <div class="col-md-4">
                    <label class="form-label">Nom <span class="text-danger">*</span></label>
                    <input v-model="form.nom" class="form-control" placeholder="Nom" />
                  </div>
                  <div class="col-md-4">
                    <label class="form-label">Prénoms</label>
                    <input v-model="form.prenoms" class="form-control" placeholder="Prénoms" />
                  </div>
                </template>

                <div class="col-md-4">
                  <label class="form-label">Téléphone</label>
                  <input v-model="form.telephone" class="form-control" placeholder="+229 00 00 00 00" />
                </div>
                <div class="col-md-4">
                  <label class="form-label">IFU</label>
                  <input v-model="form.ifu" class="form-control" placeholder="Numéro IFU" />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Email</label>
                  <input type="email" v-model="form.email" class="form-control" placeholder="email@exemple.com" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Ville</label>
                  <input v-model="form.ville" class="form-control" placeholder="Ville" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Adresse</label>
                  <input v-model="form.adresse" class="form-control" placeholder="Adresse" />
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="fermer" :disabled="saving">Annuler</button>
            <button type="button" class="btn btn-primary" @click="enregistrer" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
              {{ isEdit ? "Enregistrer" : "Créer le client" }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show"></div>
  </div>
</template>

<script>
import axios from "axios";
import Swal from "sweetalert2";

export default {
  name: "ClientModal",
  props: {
    modelValue: { type: Boolean, default: false },
    clientToEdit: { type: Object, default: null },
  },
  emits: ["update:modelValue", "saved"],
  data() {
    return {
      saving: false,
      editingType: null,
      editingId: null,
      form: this.formVide(),
    };
  },
  computed: {
    isEdit() {
      return !!this.clientToEdit;
    },
  },
  watch: {
    modelValue(value) {
      if (value) {
        this.initForm();
      }
    },
  },
  methods: {
    formVide() {
      return {
        type: "physique",
        nom: "",
        prenoms: "",
        raison_sociale: "",
        telephone: "",
        ifu: "",
        email: "",
        ville: "",
        adresse: "",
      };
    },
    initForm() {
      const c = this.clientToEdit;
      if (c) {
        this.editingType = c.type;
        this.editingId = c.id;
        this.form = {
          type: c.type,
          nom: c.type === "physique" ? c.nom : "",
          prenoms: "",
          raison_sociale: c.type === "morale" ? c.nom : "",
          telephone: c.telephone || "",
          ifu: c.ifu || "",
          email: c.email || "",
          ville: c.ville || "",
          adresse: c.adresse || "",
        };
      } else {
        this.editingType = null;
        this.editingId = null;
        this.form = this.formVide();
      }
    },
    fermer() {
      if (this.saving) return;
      this.$emit("update:modelValue", false);
    },
    payload() {
      if (this.form.type === "morale") {
        return {
          type: "morale",
          raison_sociale: this.form.raison_sociale,
          telephone: this.form.telephone,
          ifu: this.form.ifu,
          email: this.form.email,
          ville: this.form.ville,
          adresse: this.form.adresse,
        };
      }
      return {
        type: "physique",
        nom: this.form.nom,
        prenoms: this.form.prenoms,
        telephone: this.form.telephone,
        ifu: this.form.ifu,
        email: this.form.email,
        ville: this.form.ville,
        adresse: this.form.adresse,
      };
    },
    async enregistrer() {
      if (this.form.type === "morale" && !this.form.raison_sociale.trim()) {
        Swal.fire("Champ requis", "La raison sociale est obligatoire.", "warning");
        return;
      }
      if (this.form.type === "physique" && !this.form.nom.trim()) {
        Swal.fire("Champ requis", "Le nom est obligatoire.", "warning");
        return;
      }

      this.saving = true;
      try {
        let response;
        if (this.isEdit) {
          response = await axios.put(
            `/api/clients/${this.editingType}/${this.editingId}`,
            this.payload()
          );
        } else {
          response = await axios.post("/api/clients", this.payload());
        }
        Swal.fire("Succès!", "Client enregistré.", "success");
        this.$emit("saved", response.data.data);
        this.$emit("update:modelValue", false);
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
  },
};
</script>
