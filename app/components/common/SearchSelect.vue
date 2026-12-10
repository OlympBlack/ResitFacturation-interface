<template>
  <div class="rf-search-select" ref="racine" :class="{ disabled }">
    <div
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

    <ul v-if="ouvert" class="rf-search-menu">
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
  },
  beforeUnmount() {
    document.removeEventListener("click", this.onDocumentClick);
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
        this.$refs.input?.focus();
      });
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
