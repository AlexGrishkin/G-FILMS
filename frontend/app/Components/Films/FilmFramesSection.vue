<template>
  <section class="flex flex-col gap-4">
    <div
      class="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-line)] pt-6"
    >
      <h2 class="text-2xl font-extrabold tracking-tight sm:text-3xl">Кадры</h2>
      <UButton
        icon="i-lucide-upload"
        label="Добавить кадры"
        color="primary"
        variant="outline"
        class="min-h-11"
        @click="$emit('add')"
      />
    </div>

    <div
      v-if="!frames?.length"
      class="rounded-2xl border border-dashed border-[var(--color-line)] bg-[var(--color-paper)]/50 px-6 py-12 text-center text-sm text-[var(--color-ink-soft)]"
    >
      Кадров ещё нет — нажмите «Добавить кадры» выше.
    </div>

    <div
      v-else
      class="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:gap-4 lg:grid-cols-3"
    >
      <figure
        v-for="image in frames"
        :key="image.id"
        class="group relative overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)]/80"
      >
        <div class="aspect-video bg-[var(--color-paper-deep)]">
          <NuxtImg
            :src="image.imageUrl || baseImgUrl"
            alt="Кадр из фильма"
            class="h-full w-full object-cover"
          />
        </div>
        <UButton
          type="button"
          color="neutral"
          variant="solid"
          icon="i-lucide-trash-2"
          size="sm"
          class="absolute top-2 right-2 bg-[var(--color-paper)]/90 text-[var(--color-danger)] ring-1 ring-[var(--color-line)] backdrop-blur-sm hover:bg-[var(--color-paper)] hover:text-[var(--color-danger)]"
          :ui="{ leadingIcon: 'size-4' }"
          aria-label="Удалить кадр"
          @click="$emit('delete', image.id)"
        />
      </figure>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { FilmFrame } from '~/types/film';

defineProps<{
  frames?: FilmFrame[];
}>();

defineEmits<{
  add: [];
  delete: [frameId: number];
}>();

const baseImgUrl = '/films/poster-placeholder.png';
</script>
