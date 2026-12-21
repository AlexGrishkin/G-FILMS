<template>
  <div class="flex flex-col gap-8 sm:gap-10">
    <section
      class="relative isolate bg-[var(--color-paper)] sm:mb-8 sm:rounded-2xl"
    >
      <div
        class="relative aspect-video overflow-hidden rounded-t-2xl bg-linear-to-br from-[#252e25] to-[var(--color-paper-deep)] sm:absolute sm:inset-0 sm:aspect-auto sm:rounded-2xl"
        aria-hidden="true"
      >
        <UCarousel
          v-if="(film?.frames?.length ?? 0) > 1"
          v-slot="{ item }"
          :items="film?.frames ?? []"
          :autoplay="{ delay: 5500, stopOnInteraction: false }"
          :watch-drag="false"
          loop
          fade
          class="pointer-events-none absolute inset-0 motion-reduce:hidden"
          :ui="{
            viewport: 'h-full',
            container: 'h-full ms-0',
            item: 'h-full ps-0',
          }"
        >
          <NuxtImg
            :src="item.imageUrl"
            alt=""
            class="h-full w-full object-contain"
          />
        </UCarousel>
        <NuxtImg
          v-if="film?.frames?.[0]?.imageUrl"
          :src="film.frames[0].imageUrl"
          alt=""
          class="absolute inset-0 h-full w-full object-contain"
          :class="{ 'motion-safe:hidden': film.frames.length > 1 }"
        />
        <div
          class="absolute inset-0 bg-linear-to-t from-black/75 to-transparent sm:bg-linear-to-r sm:from-black/95 sm:via-black/55"
        />
      </div>

      <div
        class="relative grid gap-5 p-4 sm:aspect-video sm:grid-cols-[minmax(0,1fr)_clamp(8rem,20vw,14rem)] sm:items-end sm:gap-8 sm:p-8 lg:p-10"
      >
        <div class="min-w-0">
          <UButton
            to="/"
            color="primary"
            variant="link"
            icon="i-lucide-arrow-left"
            label="К каталогу"
            class="mb-3 min-h-11 px-0 sm:mb-5"
          />
          <h1
            class="break-words text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl"
          >
            {{ film?.name }}
          </h1>
          <p
            class="mt-2 text-sm font-semibold tabular-nums text-[#c5cbd2] sm:text-lg"
          >
            {{ releaseYearText }}
          </p>

          <div
            class="mt-5 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Действия с фильмом"
          >
            <UButton
              color="primary"
              variant="outline"
              icon="i-lucide-pencil"
              label="Изменить"
              class="min-h-11"
              @click="openUpdateModal"
            />
            <UButton
              color="error"
              variant="ghost"
              icon="i-lucide-trash-2"
              aria-label="Удалить фильм"
              class="size-11 justify-center text-[#ff9a9f]"
              @click="deleteFilm(film?.id)"
            />
          </div>
        </div>

        <NuxtImg
          :src="film?.posterUrl ?? baseImgUrl"
          :alt="film?.name || 'Постер'"
          class="aspect-[2/3] w-28 rounded-lg border border-white/25 bg-[var(--color-paper-deep)] object-cover shadow-xl sm:w-full sm:translate-y-14"
        />
      </div>
    </section>

    <section class="max-w-3xl">
      <h2 class="text-2xl font-extrabold tracking-tight sm:text-3xl">
        Описание
      </h2>
      <p
        v-if="film?.description"
        class="mt-3 break-words whitespace-pre-wrap leading-relaxed text-[var(--color-ink-soft)]"
      >
        {{ film.description }}
      </p>
      <p v-else class="mt-3 text-sm text-[var(--color-ink-soft)]">
        Описание пока не заполнено — его можно добавить позднее.
      </p>
    </section>

    <FilmFramesSection
      :frames="film?.frames"
      @add="isOpenUploadFramesFilmModal = true"
      @delete="onDeleteFrame"
    />
  </div>

  <EditFilmModal
    v-model:open="isOpenUpdateFilmModal"
    :film="film"
    @success="execute"
  />
  <UploadFramesModal
    v-model:open="isOpenUploadFramesFilmModal"
    :film-id="film?.id"
    @success="execute"
  />
</template>

<script setup lang="ts">
import EditFilmModal from '~/components/Films/EditFilmModal.vue';
import UploadFramesModal from '~/components/Films/UploadFramesModal.vue';
import FilmFramesSection from '~/components/Films/FilmFramesSection.vue';
import { fetchClient } from '~/composables/useFetchClient';
import type { FilmItem } from '~/types/film';

definePageMeta({
  middleware: 'auth',
});

const route = useRoute();
const filmId = route.params.id;

const isOpenUpdateFilmModal = ref(false);
const isOpenUploadFramesFilmModal = ref(false);

const baseImgUrl = '/films/poster-placeholder.png';

const {
  data: film,
  error,
  execute,
} = await useAsyncData<FilmItem>(`film-${filmId}`, async () => {
  try {
    return await fetchClient<FilmItem>(`/films/${filmId}`);
  } catch (e: any) {
    throw createError({
      statusCode: e.statusCode,
      statusMessage: 'Фильм не найден',
    });
  }
});

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode ?? 404,
    statusMessage: 'Фильм не найден',
  });
}

const releaseYearText = computed(() => {
  const year = film.value?.releaseYear;
  return year ? `Год выпуска: ${year}` : 'Год не указан';
});

const openUpdateModal = () => {
  if (!film.value) return;
  isOpenUpdateFilmModal.value = true;
};

const deleteFilm = async (id: number | undefined) => {
  if (!id) return;
  try {
    await fetchClient(`/films/${id}`, { method: 'DELETE' });
    navigateTo('/');
  } catch (e) {
    console.error(e);
  }
};

const onDeleteFrame = async (frameId: number) => {
  if (!film.value?.id) return;
  try {
    await fetchClient(`/films/${film.value.id}/images/${frameId}`, {
      method: 'DELETE',
    });
    await execute();
  } catch (e) {
    console.error(e);
  }
};
</script>
