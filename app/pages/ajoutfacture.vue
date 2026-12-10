<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div class="row">
      <div class="col-xl-12">
        <div class="card custom-card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h4 class="card-title mb-0">Nouvelle facture</h4>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-outline-secondary" @click="listeFactures">Liste des factures</button>
            </div>
          </div>
          <div class="card-body">
            <form @submit.prevent="creerFacture">
              <!-- Type de facture + Client -->
              <div class="row g-3">
                <div class="col-md-4">
                  <label class="form-label">Type de facture <span class="text-danger">*</span></label>
                  <SearchSelect v-model="form.type_facture_id" :options="typeOptions" placeholder="Rechercher un type..." />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Nom du client <span class="text-danger">*</span></label>
                  <div class="d-flex gap-2">
                    <SearchSelect
                      v-model="form.client"
                      :options="clientOptions"
                      placeholder="Rechercher un client..."
                      style="flex: 1 1 auto; min-width: 0; width: auto;"
                    />
                    <button
                      type="button"
                      class="btn btn-primary flex-shrink-0"
                      title="Ajouter un nouveau client"
                      @click="ouvrirClientModal"
                    >
                      <i class="ri-add-line"></i>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Ligne 3 : Article / Prix unitaire / Quantité / TVA -->
              <div class="row g-3 mt-1">
                <div class="col-md-5">
                  <label class="form-label">Désignation article <span class="text-danger">*</span></label>
                  <SearchSelect v-model="form.designation_id" :options="articleOptions" placeholder="Rechercher un article..." />
                </div>
                <div class="col-md-3">
                  <label class="form-label">Prix unitaire</label>
                  <input
                    type="number"
                    v-model.number="form.prix_unitaire"
                    class="form-control"
                    min="0"
                    step="0.01"
                    placeholder="0"
                  />
                </div>
                <div class="col-md-2">
                  <label class="form-label">Quantité</label>
                  <input type="number" v-model.number="form.quantite" class="form-control" min="1" step="1" />
                </div>
                <div class="col-md-2">
                  <label class="form-label">Taux TVA</label>
                  <SearchSelect v-model="form.taux_tva" :options="tvaOptions" placeholder="TVA" />
                </div>
              </div>

              <!-- Ligne 4 : Description -->
              <div class="row g-3 mt-1">
                <div class="col-12">
                  <label class="form-label">Description de la ligne</label>
                  <textarea
                    v-model="form.libelle_ligne"
                    class="form-control"
                    rows="2"
                    placeholder="Description de la ligne (optionnel)"
                  ></textarea>
                </div>
              </div>

              <!-- Résumé -->
              <div class="card mt-4 mb-0">
                <div class="card-header">
                  <h5 class="card-title mb-0">Résumé des montants</h5>
                </div>
                <div class="card-body">
                  <div class="row g-3">
                    <div class="col-md-3 col-6">
                      <div class="input-group">
                        <span class="input-group-text">HT</span>
                        <input :value="formatMontant(resume.montant_ht)" class="form-control" readonly />
                      </div>
                    </div>
                    <div class="col-md-3 col-6">
                      <div class="input-group">
                        <span class="input-group-text">TVA</span>
                        <input :value="formatMontant(resume.montant_tva)" class="form-control" readonly />
                      </div>
                    </div>
                    <div class="col-md-3 col-6">
                      <div class="input-group">
                        <span class="input-group-text">TTC</span>
                        <input :value="formatMontant(resume.montant_ttc)" class="form-control" readonly />
                      </div>
                    </div>
                    <div class="col-md-3 col-6">
                      <div class="input-group">
                        <span class="input-group-text">Frais gestion</span>
                        <input :value="formatMontant(resume.frais_gestion)" class="form-control" readonly />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="d-flex justify-content-end gap-2 mt-4">
                <button type="button" class="btn btn-secondary" @click="annuler">Annuler</button>
                <button type="submit" class="btn btn-primary" :disabled="saving">
                  <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
                  Enregistrer la facture
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <ClientModal v-model="clientModalOuvert" @saved="onClientSaved" />
  </div>
</template>

<script>
import PageHeader from "@/components/common/pageheader.vue";
import ClientModal from "@/components/caisse/ClientModal.vue";
import SearchSelect from "@/components/common/SearchSelect.vue";
import axios from "axios";
import Swal from "sweetalert2";

export default {
  name: "AjoutFacture",
  components: { PageHeader, ClientModal, SearchSelect },
  data() {
    return {
      dataToPass: { current: "Nouvelle facture", list: ["Facturation", "Nouvelle facture"] },
      typesFactures: [],
      clients: [],
      articles: [],
      saving: false,
      clientModalOuvert: false,
      form: {
        type_facture_id: "",
        client: "",
        designation_id: "",
        prix_unitaire: 0,
        quantite: 1,
        libelle_ligne: "",
        taux_tva: 18,
      },
      resume: {
        montant_ht: 0,
        montant_tva: 0,
        montant_ttc: 0,
        frais_gestion: 0,
      },
    };
  },
  computed: {
    typeOptions() {
      return this.typesFactures.map((t) => ({
        value: t.id,
        label: `${t.code} - ${t.libelle}`,
      }));
    },
    clientOptions() {
      return this.clients.map((c) => ({
        value: `${c.type}:${c.id}`,
        label: `${c.nom} — ${c.type === "morale" ? "Morale" : "Physique"}`,
      }));
    },
    articleOptions() {
      return this.articles.map((a) => ({
        value: a.id,
        label: `${a.nom} — ${this.formatMontant(a.montant)}`,
      }));
    },
    tvaOptions() {
      return [
        { value: 0, label: "0% (Exonéré)" },
        { value: 12, label: "12% (Réduit)" },
        { value: 18, label: "18% (Standard)" },
      ];
    },
  },
  watch: {
    "form.designation_id"() {
      this.onArticleChange();
    },
    "form.quantite"() {
      this.recalculer();
    },
    "form.prix_unitaire"() {
      this.recalculer();
    },
    "form.taux_tva"() {
      this.recalculer();
    },
  },
  mounted() {
    this.chargerCombos();
  },
  methods: {
    async chargerCombos() {
      try {
        const { data } = await axios.get("/api/type-factures");
        this.typesFactures = data.data || [];
      } catch (e) {}
      try {
        const { data } = await axios.get("/api/clients");
        this.clients = data.data || [];
      } catch (e) {}
      try {
        const { data } = await axios.get("/api/articles?actifs_seulement=1");
        this.articles = data.data || [];
      } catch (e) {}
    },
    onArticleChange() {
      const article = this.articles.find((a) => a.id === this.form.designation_id);
      if (article) {
        const taux = article.taux_tva ?? article.groupeFacturation?.taux_tva;
        if (taux !== null && taux !== undefined) {
          this.form.taux_tva = Number(taux);
        }
        this.form.prix_unitaire = Number(article.montant) || 0;
      }
      this.recalculer();
    },
    async recalculer() {
      if (!this.form.designation_id) {
        this.resume = { montant_ht: 0, montant_tva: 0, montant_ttc: 0, frais_gestion: 0 };
        return;
      }
      try {
        const { data } = await axios.post("/api/factures/calcul-montants", {
          designation_id: this.form.designation_id,
          prix_unitaire: Number(this.form.prix_unitaire) || 0,
          taux_tva: Number(this.form.taux_tva),
          quantite: Number(this.form.quantite) || 1,
        });
        this.resume = data.data || { montant_ht: 0, montant_tva: 0, montant_ttc: 0, frais_gestion: 0 };
      } catch (e) {
        this.resume = { montant_ht: 0, montant_tva: 0, montant_ttc: 0, frais_gestion: 0 };
      }
    },
    ouvrirClientModal() {
      this.clientModalOuvert = true;
    },
    onClientSaved(client) {
      this.clientModalOuvert = false;
      if (client) {
        this.clients.push(client);
        this.clients.sort((a, b) => a.nom.localeCompare(b.nom));
        this.form.client = `${client.type}:${client.id}`;
      }
    },
    async creerFacture() {
      if (!this.form.type_facture_id || !this.form.designation_id) {
        Swal.fire("Champs requis", "Veuillez choisir un type de facture et un article.", "warning");
        return;
      }
      if (!this.form.client) {
        Swal.fire("Client requis", "Veuillez sélectionner un client.", "warning");
        return;
      }

      const [clientType, clientId] = String(this.form.client).split(":");
      this.saving = true;
      try {
        const { data } = await axios.post("/api/factures", {
          type_facture_id: this.form.type_facture_id,
          client_physique_id: clientType === "physique" ? Number(clientId) : null,
          client_moral_id: clientType === "morale" ? Number(clientId) : null,
          designation_id: this.form.designation_id,
          prix_unitaire: Number(this.form.prix_unitaire) || 0,
          quantite: Number(this.form.quantite) || 1,
          libelle_ligne: this.form.libelle_ligne,
          taux_tva: Number(this.form.taux_tva),
        });
        const created = data.data;
        await Swal.fire("Succès!", "Facture créée avec succès.", "success");
        this.$router.push(`/voirfacture?id=${created.id}`);
      } catch (error) {
        const errors = error.response?.data?.errors;
        const message = errors
          ? Object.values(errors)[0][0]
          : error.response?.data?.message || "Erreur lors de la création.";
        Swal.fire("Erreur!", message, "error");
      } finally {
        this.saving = false;
      }
    },
    annuler() {
      this.$router.push("/factures");
    },
    listeFactures() {
      this.$router.push("/factures");
    },
    formatMontant(montant) {
      return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Number(montant || 0));
    },
  },
};
</script>
