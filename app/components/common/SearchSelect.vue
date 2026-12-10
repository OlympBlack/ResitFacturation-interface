<template>
  <div class="rf-search-select" ref="racine" :class="{ disabled }">
    <div
      ref="control"
      class="rf-search-control form-control"
      :class="{ open: ouvert }"
      @mousedown="onControlMouseDown"
      @click="activer"
    >
      <span v-if="!ouvert" class="rf-search-value" :class="{ 'rf-search-placeholder': !selectedLabel }">
        {{ selectedLabel || placeholder }}
      </span>
      <input
        v-else
        ref="input"
        v-model="recherche"
        type="text"
        class="rf-search-input"
        :placeholder="placeholder"
        :disabled="disabled"
        @input="onInput"
        @keydown.down.prevent="descendre"
        @keydown.up.prevent="monter"
        @keydown.enter.prevent="entrer"
        @keydown.esc.prevent="fermer"
        @blur="onBlur"
      />
      <i class="ri-arrow-down-s-line rf-search-arrow" :class="{ open: ouvert }"></i>
    </div>

    <Teleport to="body">
      <ul v-if="ouvert" ref="menu" class="rf-search-menu" :style="menuStyle">
        <li
          v-for="(opt, index) in filtered"
          :key="opt.value"
          class="rf-search-option"
          :class="{ active: index === indexActif, selected: estSelectionne(opt) }"
          @mousedown.prevent="selectionner(opt)"
          @mouseenter="indexActif = index"
        >
          {{ opt.label }}
        </li>
        <li v-if="filtered.length === 0" class="rf-search-empty">Aucun résultat</li>
      </ul>
    </Teleport>
  </div>
</template>

<script>
export default {
  name: "SearchSelect",
  props: {
    modelValue: { type: [String, Number], default: null },
    options: { type: Array, default: () => [] },
    placeholder: { type: String, default: "Rechercher..." },
    disabled: { type: Boolean, default: false },
  },
  emits: ["update:modelValue"],
  data() {
    return {
      ouvert: false,
      recherche: "",
      indexActif: -1,
      menuStyle: {},
    };
  },
  computed: {
    selectedLabel() {
      const option = this.options.find((opt) => this.estEgal(opt.value, this.modelValue));
      return option ? option.label : "";
    },
    filtered() {
      const query = this.recherche.trim().toLowerCase();
      if (!query) {
        return this.options;
      }
      return this.options.filter((opt) =>
        String(opt.label).toLowerCase().includes(query)
      );
    },
  },
  mounted() {
    document.addEventListener("click", this.onDocumentClick);
    window.addEventListener("resize", this.positionnerMenu);
    window.addEventListener("scroll", this.positionnerMenu, true);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.onDocumentClick);
    window.removeEventListener("resize", this.positionnerMenu);
    window.removeEventListener("scroll", this.positionnerMenu, true);
  },
  methods: {
    estEgal(a, b) {
      if (b === null || b === undefined || b === "") {
        return false;
      }
      return String(a) === String(b);
    },
    estSelectionne(option) {
      return this.estEgal(option.value, this.modelValue);
    },
    onControlMouseDown(event) {
      if (this.ouvert || this.disabled) {
        return;
      }
      event.preventDefault();
      this.activer();
    },
    activer() {
      if (this.disabled || this.ouvert) {
        return;
      }
      this.ouvert = true;
      this.recherche = "";
      this.indexActif = -1;
      this.$nextTick(() => {
        this.positionnerMenu();
        this.$refs.input?.focus();
      });
    },
    positionnerMenu() {
      if (!this.ouvert) {
        return;
      }
      const control = this.$refs.control;
      if (!control) {
        return;
      }
      const rect = control.getBoundingClientRect();
      const espaceSous = window.innerHeight - rect.bottom;
      const ouvrirAuDessus = espaceSous < 240 && rect.top > espaceSous;
      this.menuStyle = {
        position: "fixed",
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        top: ouvrirAuDessus ? "auto" : `${rect.bottom + 4}px`,
        bottom: ouvrirAuDessus ? `${window.innerHeight - rect.top + 4}px` : "auto",
      };
    },
    fermer() {
      this.ouvert = false;
      this.recherche = "";
      this.indexActif = -1;
    },
    onInput() {
      this.indexActif = this.filtered.length ? 0 : -1;
    },
    onBlur() {
      setTimeout(() => this.fermer(), 120);
    },
    onDocumentClick(event) {
      if (!this.$refs.racine?.contains(event.target)) {
        this.fermer();
      }
    },
    descendre() {
      if (!this.filtered.length) {
        return;
      }
      this.indexActif = (this.indexActif + 1) % this.filtered.length;
    },
    monter() {
      if (!this.filtered.length) {
        return;
      }
      this.indexActif =
        this.indexActif <= 0 ? this.filtered.length - 1 : this.indexActif - 1;
    },
    entrer() {
      if (this.indexActif >= 0 && this.indexActif < this.filtered.length) {
        this.selectionner(this.filtered[this.indexActif]);
      }
    },
    selectionner(option) {
      this.$emit("update:modelValue", option.value);
      this.fermer();
    },
  },
};
</script>
