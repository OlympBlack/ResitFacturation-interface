<template>
  <div class="d-md-flex d-block align-items-center justify-content-between my-1 py-3 page-header-breadcrumb">
    <h1 class="page-title fw-semibold fs-18 mb-0">{{ propData?.current }}</h1>
    <div class="ms-md-1 ms-0">
      <nav>
        <ol class="breadcrumb mb-0">
          <li
            v-for="(value, key) in propData.list"
            :key="key"
            class="breadcrumb-item"
            :class="key == propData.list.length - 1 ? 'active' : ''"
          >
            <span v-if="key === propData.list.length - 1">{{ value }}</span>
            <span v-else>
              <a href="#" @click="back()">{{ value }}</a>
            </span>
          </li>
        </ol>
      </nav>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    propData: Object,
  },
  methods: {
    back() {
      return history.back();
    },
  },
};
</script>
