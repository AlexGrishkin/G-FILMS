<template>
  <UApp>
    <div class="min-h-dvh flex flex-col">
      <AppHeader />
      <main
        class="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
      >
        <NuxtPage />
      </main>
    </div>
  </UApp>
</template>

<script setup lang="ts">
import AppHeader from '~/Components/Layout/AppHeader.vue';
</script>
