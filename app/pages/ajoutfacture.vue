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
              <!-- Type / Client / Date / Mode de paiement -->
              <div class="row g-3">
                <div class="col-md-3">
                  <label class="form-label">Type de facture <span class="text-danger">*</span></label>
                  <SearchSelect v-model="form.type_facture_id" :options="typeOptions" placeholder="Rechercher un type..." />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Client <span class="text-danger">*</span></label>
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
                <div class="col-md-2">
                  <label class="form-label">Date d'émission</label>
                  <input type="date" v-model="form.date_emission" class="form-control" />
                </div>
                <div class="col-md-3">
                  <label class="form-label">Mode de paiement</label>
                  <select v-model="form.mode_paiement" class="form-select">
                    <option v-for="m in modePaiementOptions" :key="m.value" :value="m.value">{{ m.label }}</option>
                  </select>
                </div>

                <div class="col-md-8">
                  <label class="form-label">Intitulé</label>
                  <input
                    type="text"
                    v-model="form.objet"
                    class="form-control"
                    placeholder="Intitulé de la facture"
                  />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Type AIB</label>
                  <select v-model="form.type_aib_id" class="form-select" @change="onTypeAibChange">
                    <option :value="null">-- Aucun AIB --</option>
                    <option v-for="aib in typesAib" :key="aib.id" :value="aib.id">
                      {{ aib.libelle }} {{ Number(aib.taux) > 0 ? `(${aib.taux}%)` : "" }}
                    </option>
                  </select>
                  <small v-if="selectedAibDescription" class="text-muted d-block mt-1 fs-11">
                    <i class="ri-information-line me-1"></i>{{ selectedAibDescription }}
                  </small>
                </div>
              </div>

              <!-- Lignes de facture -->
              <div class="mt-4">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <label class="form-label mb-0">Lignes de facture</label>
                  <button type="button" class="btn btn-sm btn-primary" @click="ajouterLigne">
                    <i class="ri-add-line me-1"></i> Ajouter un produit ou service
                  </button>
                </div>

                <div class="table-responsive">
                  <table class="table table-bordered align-middle">
                    <thead class="table-light">
                      <tr>
                        <th style="min-width: 240px;">Article / Désignation</th>
                        <th style="width: 110px;" class="text-center">Qté</th>
                        <th style="width: 110px;">Unité</th>
                        <th style="width: 150px;" class="text-end">PU TTC</th>
                        <th style="width: 150px;">Groupe</th>
                        <th style="width: 90px;" class="text-center">TVA %</th>
                        <th style="width: 150px;" class="text-end">Montant TTC</th>
                        <th style="width: 50px;" class="text-center"></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(ligne, index) in form.lignes" :key="index">
                        <td>
                          <SearchSelect
                            :model-value="ligne.article_id"
                            :options="articleOptions"
                            placeholder="Rechercher un article..."
                            @update:modelValue="(value) => onArticleChange(ligne, value)"
                          />
                          <input
                            type="text"
                            v-model="ligne.designation"
                            class="form-control form-control-sm mt-1"
                            placeholder="Désignation"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0.001"
                            step="0.001"
                            v-model.number="ligne.quantite"
                            class="form-control form-control-sm text-center"
                          />
                        </td>
                        <td>
                          <input v-model="ligne.unite" type="text" class="form-control form-control-sm" />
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
                        <td>
                          <select v-model="ligne.tax_group" class="form-select form-select-sm" @change="onGroupeChange(ligne)">
                            <option v-for="g in groupesFacturation" :key="g.code" :value="g.code">
                              {{ g.code }} — {{ g.libelle }}
                            </option>
                          </select>
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            v-model.number="ligne.taux_tva"
                            class="form-control form-control-sm text-center"
                          />
                        </td>
                        <td class="text-end fw-bold">{{ formatMontant(montantLigneTtc(ligne)) }}</td>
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
                        <td colspan="8" class="text-center text-muted py-3">Aucune ligne de facture</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- Résumé -->
              <div class="row justify-content-end mt-3">
                <div class="col-md-5">
                  <div class="card mb-0">
                    <div class="card-body py-3">
                      <div class="d-flex justify-content-between py-1">
                        <span>Total HT</span>
                        <span>{{ formatMontant(resume.montant_ht) }}</span>
                      </div>
                      <div class="d-flex justify-content-between py-1">
                        <span>TVA</span>
                        <span>{{ formatMontant(resume.tva) }}</span>
                      </div>
                      <div v-if="resume.montant_aib > 0" class="d-flex justify-content-between py-1">
                        <span>AIB ({{ form.taux_aib }}%)</span>
                        <span>{{ formatMontant(resume.montant_aib) }}</span>
                      </div>
                      <div class="d-flex justify-content-between py-1 border-top mt-1 pt-2 fw-bold">
                        <span>Total TTC</span>
                        <span>{{ formatMontant(resume.montant_ttc) }}</span>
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

const ligneVide = (groupe) => ({
  article_id: "",
  designation: "",
  unite: "unité",
  quantite: 1,
  prix_unitaire: 0,
  tax_group: groupe ? groupe.code : "B",
  taux_tva: groupe ? Number(groupe.taux_tva) || 0 : 18,
});

export default {
  name: "AjoutFacture",
  components: { PageHeader, ClientModal, SearchSelect },
  data() {
    return {
      dataToPass: { current: "Nouvelle facture", list: ["Facturation", "Nouvelle facture"] },
      typesFactures: [],
      clients: [],
      articles: [],
      groupesFacturation: [],
      typesAib: [],
      saving: false,
      clientModalOuvert: false,
      form: this.formInitial(),
    };
  },
  computed: {
    typeOptions() {
      return this.typesFactures
        .filter((t) => !["FA", "EA"].includes(String(t.code_dgi || "").toUpperCase()))
        .map((t) => ({ value: t.id, label: `${t.code} - ${t.libelle}` }));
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
        label: a.libelle_complet || `${a.nom}`,
      }));
    },
    modePaiementOptions() {
      return [
        { value: "espèce", label: "Espèces" },
        { value: "virement", label: "Virement" },
        { value: "chèque", label: "Chèque" },
        { value: "carte_bancaire", label: "Carte bancaire" },
        { value: "mobile_money", label: "Mobile Money" },
        { value: "credit", label: "Crédit" },
        { value: "autre", label: "Autre" },
      ];
    },
    selectedAibDescription() {
      return this.typesAib.find((a) => a.id === this.form.type_aib_id)?.description || "";
    },
    resume() {
      const totaux = this.form.lignes.reduce(
        (acc, ligne) => {
          const ttc = this.arrondir(this.montantLigneTtc(ligne));
          const taux = Number(ligne.taux_tva) || 0;
          const ht = taux > 0 ? this.arrondir(ttc / (1 + taux / 100)) : ttc;
          acc.montant_ht = this.arrondir(acc.montant_ht + ht);
          acc.tva = this.arrondir(acc.tva + (ttc - ht));
          acc.montant_ttc = this.arrondir(acc.montant_ttc + ttc);
          return acc;
        },
        { montant_ht: 0, tva: 0, montant_ttc: 0 }
      );
      totaux.montant_aib = this.arrondir((totaux.montant_ttc * (Number(this.form.taux_aib) || 0)) / 100);
      return totaux;
    },
  },
  mounted() {
    this.chargerCombos();
  },
  methods: {
    formInitial() {
      return {
        type_facture_id: "",
        client: "",
        date_emission: new Date().toISOString().slice(0, 10),
        mode_paiement: "espèce",
        objet: "",
        type_aib_id: null,
        taux_aib: 0,
        lignes: [ligneVide()],
      };
    },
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
      try {
        const { data } = await axios.get("/api/groupes-factures");
        this.groupesFacturation = data.data || [];
      } catch (e) {}
      try {
        const { data } = await axios.get("/api/types-aib");
        this.typesAib = data.data || [];
      } catch (e) {}

      if (this.typeOptions.length && !this.form.type_facture_id) {
        this.form.type_facture_id = this.typeOptions[0].value;
      }

      const groupeB = this.groupesFacturation.find((g) => String(g.code).toUpperCase() === "B");
      if (groupeB && this.form.lignes.length) {
        this.form.lignes[0].tax_group = groupeB.code;
        this.form.lignes[0].taux_tva = Number(groupeB.taux_tva) || 0;
      }
    },
    groupeDefaut() {
      return (
        this.groupesFacturation.find((g) => String(g.code).toUpperCase() === "B") ||
        this.groupesFacturation[0] ||
        null
      );
    },
    onArticleChange(ligne, value) {
      ligne.article_id = value;
      const article = this.articles.find((a) => a.id === value);
      if (!article) {
        return;
      }
      ligne.designation = article.nom;
      ligne.prix_unitaire = Number(article.montant) || 0;
      ligne.tax_group = article.tax_group || this.groupeDefaut()?.code || "B";
      const groupe = this.groupesFacturation.find(
        (g) => String(g.code).toUpperCase() === String(ligne.tax_group).toUpperCase()
      );
      ligne.taux_tva =
        article.taux_tva !== undefined && article.taux_tva !== null
          ? Number(article.taux_tva)
          : Number(groupe?.taux_tva) || 0;
    },
    onGroupeChange(ligne) {
      const groupe = this.groupesFacturation.find(
        (g) => String(g.code).toUpperCase() === String(ligne.tax_group).toUpperCase()
      );
      ligne.taux_tva = Number(groupe?.taux_tva) || 0;
    },
    onTypeAibChange() {
      const aib = this.typesAib.find((a) => a.id === this.form.type_aib_id);
      this.form.taux_aib = aib ? Number(aib.taux) || 0 : 0;
    },
    ajouterLigne() {
      this.form.lignes.push(ligneVide(this.groupeDefaut()));
    },
    supprimerLigne(index) {
      this.form.lignes.splice(index, 1);
    },
    montantLigneTtc(ligne) {
      return (Number(ligne.prix_unitaire) || 0) * (Number(ligne.quantite) || 0);
    },
    arrondir(valeur) {
      return Math.round((valeur + Number.EPSILON) * 100) / 100;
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
      if (!this.form.type_facture_id) {
        Swal.fire("Champs requis", "Veuillez choisir un type de facture.", "warning");
        return;
      }
      if (!this.form.client) {
        Swal.fire("Client requis", "Veuillez sélectionner un client.", "warning");
        return;
      }
      if (!this.form.lignes.length) {
        Swal.fire("Lignes requises", "Ajoutez au moins une ligne à la facture.", "warning");
        return;
      }
      const invalide = this.form.lignes.some(
        (l) => !l.designation || Number(l.prix_unitaire) <= 0 || Number(l.quantite) <= 0
      );
      if (invalide) {
        Swal.fire(
          "Ligne invalide",
          "Chaque ligne doit avoir une désignation, une quantité et un prix supérieur à 0.",
          "warning"
        );
        return;
      }

      const [clientType, clientId] = String(this.form.client).split(":");
      this.saving = true;
      try {
        const { data } = await axios.post("/api/factures", {
          type_facture_id: this.form.type_facture_id,
          client_physique_id: clientType === "physique" ? Number(clientId) : null,
          client_moral_id: clientType === "morale" ? Number(clientId) : null,
          date_emission: this.form.date_emission,
          mode_paiement: this.form.mode_paiement,
          objet: this.form.objet,
          type_aib_id: this.form.type_aib_id || null,
          taux_aib: Number(this.form.taux_aib) || 0,
          lignes: this.form.lignes.map((l) => ({
            designation: l.designation,
            unite: l.unite,
            quantite: Number(l.quantite),
            prix_unitaire: Number(l.prix_unitaire),
            tax_group: l.tax_group,
            taux_tva: Number(l.taux_tva) || 0,
          })),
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
