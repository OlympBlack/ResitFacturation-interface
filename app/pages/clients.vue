<template>
  <div>
    <PageHeader :propData="dataToPass" />
    <br />

    <div class="row">
      <div class="col-xl-12">
        <div class="card custom-card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h4 class="card-title mb-0">Clients</h4>
            <button class="btn btn-primary btn-sm" @click="ouvrirCreation">
              <i class="ri-add-line me-1"></i> Nouveau client
            </button>
          </div>
          <div class="card-body">
            <div v-if="loading" class="text-center py-4">
              <div class="spinner-border text-primary" role="status"></div>
            </div>
            <div v-else class="table-responsive">
              <table class="table table-bordered text-nowrap align-middle">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Nom</th>
                    <th>Type</th>
                    <th>Téléphone</th>
                    <th>IFU</th>
                    <th>Email</th>
                    <th>Ville</th>
                    <th style="width: 120px;" class="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(client, index) in clients" :key="`${client.type}-${client.id}`">
                    <td>{{ index + 1 }}</td>
                    <td class="fw-semibold">{{ client.nom }}</td>
                    <td>
                      <span class="badge" :class="client.type === 'morale' ? 'bg-info' : 'bg-secondary'">
                        {{ client.type === "morale" ? "Morale" : "Physique" }}
                      </span>
                    </td>
                    <td>{{ client.telephone || "-" }}</td>
                    <td>{{ client.ifu || "-" }}</td>
                    <td>{{ client.email || "-" }}</td>
                    <td>{{ client.ville || "-" }}</td>
                    <td class="text-center">
                      <div class="d-inline-flex gap-1 align-items-center justify-content-center">
                        <button
                          type="button"
                          class="badge bg-primary d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Modifier"
                          v-tooltip="'Modifier'"
                          @click="ouvrirEdition(client)"
                        >
                          <i class="ri-pencil-line fs-14"></i>
                        </button>
                        <button
                          type="button"
                          class="badge bg-danger d-inline-flex align-items-center justify-content-center p-2 text-white border-0 shadow-sm"
                          style="cursor: pointer; width: 30px; height: 30px; border-radius: 6px;"
                          title="Supprimer"
                          v-tooltip="'Supprimer'"
                          @click="supprimer(client)"
                        >
                          <i class="ri-delete-bin-line fs-14"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="clients.length === 0">
                    <td colspan="8" class="text-center text-muted py-3">Aucun client enregistré</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ClientModal v-model="modalOuvert" :client-to-edit="clientToEdit" @saved="onSaved" />
  </div>
</template>

<script>
import PageHeader from "@/components/common/pageheader.vue";
import ClientModal from "@/components/caisse/ClientModal.vue";
import axios from "axios";
import Swal from "sweetalert2";

export default {
  name: "Clients",
  components: { PageHeader, ClientModal },
  data() {
    return {
      dataToPass: { current: "Clients", list: ["Général", "Clients"] },
      clients: [],
      loading: false,
      modalOuvert: false,
      clientToEdit: null,
    };
  },
  mounted() {
    this.charger();
  },
  methods: {
    async charger() {
      this.loading = true;
      try {
        const { data } = await axios.get("/api/clients");
        this.clients = data.data || [];
      } catch (error) {
        Swal.fire("Erreur!", "Impossible de charger les clients.", "error");
      } finally {
        this.loading = false;
      }
    },
    ouvrirCreation() {
      this.clientToEdit = null;
      this.modalOuvert = true;
    },
    ouvrirEdition(client) {
      this.clientToEdit = client;
      this.modalOuvert = true;
    },
    onSaved() {
      this.modalOuvert = false;
      this.charger();
    },
    async supprimer(client) {
      const confirmation = await Swal.fire({
        title: "Confirmer la suppression ?",
        text: client.nom,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
      });
      if (!confirmation.isConfirmed) return;
      try {
        await axios.delete(`/api/clients/${client.type}/${client.id}`);
        Swal.fire("Supprimé!", "Client supprimé.", "success");
        await this.charger();
      } catch (error) {
        Swal.fire("Erreur!", error.response?.data?.message || "Suppression impossible.", "error");
      }
    },
  },
};
</script>
