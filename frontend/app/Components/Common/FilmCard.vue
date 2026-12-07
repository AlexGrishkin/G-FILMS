<template>
  <article
    class="group relative min-w-0 overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] transition-colors hover:border-[var(--color-accent)]/60 focus-within:border-[var(--color-accent)]"
  >
    <NuxtLink :to="routePath" class="block h-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--color-accent)]">
      <div class="relative aspect-[2/3] overflow-hidden bg-[var(--color-paper-deep)]">
        <NuxtImg
          :src="posterUrl ?? baseImgUrl"
          :alt="name"
          class="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
        />
      </div>
      <div class="p-3 sm:p-4">
        <h2 class="break-words text-sm font-bold leading-snug sm:text-base">
          {{ name }}
        </h2>
        <p class="mt-1 text-xs font-semibold tabular-nums text-[var(--color-ink-soft)] sm:text-sm">
          {{ releaseYearText }}
        </p>
      </div>
    </NuxtLink>

    <UButton
      type="button"
      color="neutral"
      variant="solid"
      icon="i-lucide-trash-2"
      size="sm"
      class="absolute top-2.5 right-2.5 z-10 bg-[var(--color-paper)]/90 text-[var(--color-danger)] ring-1 ring-[var(--color-line)] backdrop-blur-sm hover:bg-[var(--color-paper)] hover:text-[var(--color-danger)]"
      :ui="{ leadingIcon: 'size-4' }"
      aria-label="Удалить фильм"
      @click.stop.prevent="$emit('deleteFilm', id)"
    />
  </article>
</template>

<script setup lang="ts">
export interface FilmItem {
  id: number;
  name: string;
  description?: string;
  releaseYear?: string;
  posterUrl?: string;
}

const props = defineProps<FilmItem>();
const routePath = computed(() => `/film/${props.id}`);

defineEmits(['deleteFilm']);

const baseImgUrl = '/films/poster-placeholder.png';
const releaseYearText = computed(() => {
  return props.releaseYear ?? 'Год не указан';
});
</script>
