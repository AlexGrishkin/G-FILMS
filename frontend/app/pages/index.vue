<template>
  <div class="flex flex-col gap-8">
    <section
      class="flex flex-col items-start gap-5 border-b border-[var(--color-line)] pb-6 sm:flex-row sm:items-end sm:justify-between"
    >
      <div class="max-w-2xl">
        <h1
          class="text-4xl font-extrabold tracking-tight sm:text-5xl"
        >
          Каталог фильмов
        </h1>
      </div>

      <UModal v-model:open="openModal" title="Новый фильм">
        <UButton
          icon="i-lucide-plus"
          label="Добавить фильм"
          color="primary"
          class="film-action"
        />

        <template #content>
          <div class="film-dialog flex flex-col gap-4 p-5 sm:p-7">
            <div>
              <h2 class="font-display text-xl font-semibold">Новый фильм</h2>
              <p class="mt-1 text-sm text-[var(--color-ink-soft)]">
                Постер можно добавить позже.
              </p>
            </div>
            <UFormField label="Название" :ui="{ label: 'font-semibold' }">
              <UInput v-model="form.name" placeholder="Например, Северный свет" class="w-full" size="lg" />
            </UFormField>
            <UFormField label="Описание" :ui="{ label: 'font-semibold' }">
              <UTextarea
                v-model="form.description"
                placeholder="Коротко о сюжете" class="w-full"
                :rows="4"
                autoresize
              />
            </UFormField>
            <UFormField label="Год выпуска" :ui="{ label: 'font-semibold' }">
              <UInput
                v-model="form.releaseYear"
                placeholder="Например, 2022" class="w-full"
                size="lg"
              />
            </UFormField>
            <UFileUpload
              v-model="form.posterImage"
              label="Постер"
              description="PNG, JPG"
              accept="image/*"
              class="w-full min-h-44"
            />
            <div class="flex justify-end gap-2 pt-2">
              <UButton
                color="neutral"
                variant="ghost"
                label="Отмена"
                @click="openModal = false"
              />
              <UButton
                label="Сохранить"
                class="film-action"
                @click="sendFilm"
              />
            </div>
          </div>
        </template>
      </UModal>
    </section>

    <section v-if="!data?.length" class="rounded-2xl border border-dashed border-[var(--color-line)] bg-[var(--color-paper)]/50 px-6 py-16 text-center">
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

export interface FilmItem {
  id: number;
  name: string;
  description?: string;
  releaseYear?: string;
  posterUrl?: string;
}

const openModal = ref(false);

const form = reactive({
  name: '',
  description: '',
  releaseYear: '',
  posterImage: null as File | null,
});

const { data, execute: executeFilms } = await useAsyncData<FilmItem[]>(
  'films',
  () => {
    return $fetch('http://localhost:3000/films/');
  },
);

const sendFilm = async () => {
  const formData = new FormData();
  formData.append('name', form.name);
  formData.append('description', form.description);
  formData.append('releaseYear', form.releaseYear);
  if (form.posterImage) formData.append('poster', form.posterImage);

  try {
    const res = await $fetch<FilmItem>('http://localhost:3000/films', {
      method: 'POST',
      body: formData,
    });

    if (res.id) {
      await executeFilms();
      openModal.value = false;
      Object.assign(form, {
        name: '',
        description: '',
        releaseYear: '',
        posterImage: null,
      });
    }
  } catch (e) {
    console.error(e);
  }
};

const deleteFilm = async (filmId: number) => {
  try {
    await $fetch(`http://localhost:3000/films/${filmId}`, {
      method: 'DELETE',
    });
    await executeFilms();
  } catch (e) {
    console.error(e);
  }
};
</script>
