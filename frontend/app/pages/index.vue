<template>
  <div class="flex flex-col gap-8">
    <section
      class="flex flex-col items-start gap-5 border-b border-[var(--color-line)] pb-6 sm:flex-row sm:items-end sm:justify-between"
    >
      <div class="max-w-2xl">
        <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Каталог фильмов
        </h1>
      </div>

      <CreateFilmModal v-model:open="openModal" @success="executeFilms" />
    </section>

    <section
      v-if="!data?.length"
      class="rounded-2xl border border-dashed border-[var(--color-line)] bg-[var(--color-paper)]/50 px-6 py-16 text-center"
    >
      <p class="font-display text-xl text-[var(--color-ink)]">Пока пусто</p>
      <p class="mt-2 text-sm text-[var(--color-ink-soft)]">
        Добавьте первый фильм — он появится в сетке каталога.
      </p>
    </section>

    <section
      v-else
      class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,8rem),1fr))] gap-3 sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] sm:gap-5 xl:grid-cols-5"
    >
      <FilmCard
        v-for="item in data"
        :id="item.id"
        :key="item.id"
        :name="item.name"
        :description="item.description"
        :release-year="item.releaseYear"
        :poster-url="item.posterUrl"
        @delete-film="deleteFilm"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
import FilmCard from '~/Components/Common/FilmCard.vue';
import CreateFilmModal from '~/Components/Films/CreateFilmModal.vue';
import { fetchClient } from '~/composables/useFetchClient';
import type { FilmItem } from '~/types/film';

definePageMeta({
  middleware: 'auth',
});

const openModal = ref(false);

const { data, execute: executeFilms } = await useAsyncData<FilmItem[]>(
  'films',
  () => fetchClient<FilmItem[]>('/films'),
);

const deleteFilm = async (filmId: number) => {
  try {
    await fetchClient(`/films/${filmId}`, { method: 'DELETE' });
    await executeFilms();
  } catch (e) {
    console.error(e);
  }
};
</script>
