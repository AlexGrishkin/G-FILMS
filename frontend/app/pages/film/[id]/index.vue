<template>
  <div class="flex flex-col gap-8 sm:gap-10">
    <section class="relative isolate bg-[var(--color-paper)] sm:mb-8 sm:rounded-2xl">
      <div
        class="relative aspect-video overflow-hidden rounded-t-2xl bg-linear-to-br from-[#252e25] to-[var(--color-paper-deep)] sm:absolute sm:inset-0 sm:aspect-auto sm:rounded-2xl"
        aria-hidden="true"
      >
        <NuxtImg
          v-if="film?.frames?.[0]?.imageUrl"
          :src="film.frames[0].imageUrl"
          alt=""
          class="absolute inset-0 h-full w-full object-cover"
        />
        <div class="absolute inset-0 bg-linear-to-t from-black/75 to-transparent sm:bg-linear-to-r sm:from-black/95 sm:via-black/55" />
      </div>

      <div class="relative grid gap-5 p-4 sm:min-h-96 sm:grid-cols-[minmax(0,1fr)_clamp(8rem,20vw,14rem)] sm:items-end sm:gap-8 sm:p-8 lg:p-10">
        <div class="min-w-0">
          <UButton
            to="/"
            color="primary"
            variant="link"
            icon="i-lucide-arrow-left"
            label="К каталогу"
            class="mb-3 min-h-11 px-0 sm:mb-5"
          />
          <h1 class="break-words text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
            {{ film?.name }}
          </h1>
          <p class="mt-2 text-sm font-semibold tabular-nums text-[#c5cbd2] sm:text-lg">
            {{ releaseYearText }}
          </p>

          <div class="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Действия с фильмом">
            <UButton
              color="primary"
              variant="outline"
              icon="i-lucide-pencil"
              label="Изменить"
              class="min-h-11"
              @click="openUpdateModal(film)"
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
      <h2 class="text-2xl font-extrabold tracking-tight sm:text-3xl">Описание</h2>
      <p
        v-if="film?.description"
        class="mt-3 break-words whitespace-pre-wrap leading-relaxed text-[var(--color-ink-soft)]"
      >
        {{ film.description }}
      </p>
      <p v-else class="mt-3 text-sm text-[var(--color-ink-soft)]">
        Описание пока не заполнено — его можно добавить в редактировании.
      </p>
    </section>

    <section class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-line)] pt-6">
        <div>
          <h2 class="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Кадры
          </h2>
        </div>
        <UButton
          icon="i-lucide-upload"
          label="Добавить кадры" color="primary" variant="outline"
          class="min-h-11"
          @click="isOpenUploadFramesFilmModal = true"
        />
      </div>

      <div
        v-if="!film?.frames?.length"
        class="rounded-2xl border border-dashed border-[var(--color-line)] bg-[var(--color-paper)]/50 px-6 py-12 text-center text-sm text-[var(--color-ink-soft)]"
      >
        Кадров ещё нет — нажмите «Добавить кадры» выше.
      </div>

      <div
        v-else
        class="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:gap-4 lg:grid-cols-3"
      >
        <figure
          v-for="image in film?.frames"
          :key="image.id"
          class="group relative overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)]/80"
        >
          <div class="aspect-video bg-[var(--color-paper-deep)]">
            <NuxtImg
              :src="image?.imageUrl ?? baseImgUrl"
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
            @click="deleteFilmFrame(String(film?.id), String(image?.id))"
          />
        </figure>
      </div>
    </section>
  </div>

  <UModal v-model:open="isOpenUpdateFilmModal" title="Редактирование">
    <template #content>
      <div class="film-dialog flex flex-col gap-4 p-5 sm:p-7">
        <div>
          <h2 class="font-display text-xl font-semibold">Редактирование</h2>
          <p class="mt-1 text-sm text-[var(--color-ink-soft)]">
            Текст можно обновить без смены постера.
          </p>
        </div>
        <UFormField label="Название" :ui="{ label: 'font-semibold' }">
          <UInput v-model="updateFilmForm.name" placeholder="Например, Северный свет" class="w-full" size="lg" />
        </UFormField>
        <UFormField label="Описание" :ui="{ label: 'font-semibold' }">
          <UTextarea
            v-model="updateFilmForm.description"
            placeholder="Коротко о сюжете" class="w-full"
            :rows="4"
            autoresize
          />
        </UFormField>
        <UFormField label="Год выпуска" :ui="{ label: 'font-semibold' }">
          <UInput
            v-model="updateFilmForm.releaseYear"
            placeholder="Например, 2022" class="w-full"
            size="lg"
          />
        </UFormField>
        <figure
          v-if="updateFilmForm.posterUrl"
          class="flex justify-center rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-deep)] p-4"
        >
          <NuxtImg
            :src="updateFilmForm.posterUrl"
            alt="Текущий постер фильма"
            class="h-auto max-h-56 w-auto max-w-full rounded-lg object-contain shadow-lg"
          />
        </figure>
        <UFileUpload
          v-model="updateFilmForm.newPosterImage"
          label="Новый постер"
          description="Необязательно"
          accept="image/*"
          class="w-full min-h-40"
        />
        <div class="flex justify-end gap-2 pt-2">
          <UButton
            color="neutral"
            variant="ghost"
            label="Отмена"
            @click="isOpenUpdateFilmModal = false"
          />
          <UButton
            label="Сохранить"
            class="film-action"
            @click="updateFilm(Number(updateFilmForm.id))"
          />
        </div>
      </div>
    </template>
  </UModal>

  <UModal v-model:open="isOpenUploadFramesFilmModal" title="Загрузка кадров">
    <template #content>
      <div class="film-dialog flex flex-col gap-4 p-5 sm:p-7">
        <div>
          <h2 class="font-display text-xl font-semibold">Загрузка кадров</h2>
          <p class="mt-1 text-sm text-[var(--color-ink-soft)]">
            Можно выбрать несколько файлов сразу.
          </p>
        </div>
        <UFileUpload
          v-model="frameFiles"
          layout="list"
          multiple
          accept="image/*"
          label="Кадры"
          description="PNG, JPG"
          class="w-full min-h-48"
        />
        <div class="flex justify-end gap-2 pt-2">
          <UButton
            color="neutral"
            variant="ghost"
            label="Отмена"
            @click="isOpenUploadFramesFilmModal = false"
          />
          <UButton
            label="Загрузить"
            class="film-action"
            @click="uploadFrames(String(film?.id))"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
export interface FilmFrame {
  id: number;
  filmId: number;
  imageUrl: string;
  sortOrder: number;
}

export interface FilmItem {
  id: number;
  name: string;
  description?: string;
  releaseYear?: string;
  posterUrl?: string;
  frames?: FilmFrame[];
}

const route = useRoute();

const filmId = route.params.id;
const isOpenUpdateFilmModal = ref(false);
const isOpenUploadFramesFilmModal = ref(false);
const updateFilmForm = reactive({
  id: '',
  name: '',
  description: '',
  releaseYear: '',
  posterUrl: '',
  newPosterImage: null as File | null,
});

const frameFiles = ref<File[] | null>(null);

const baseImgUrl = '/films/poster-placeholder.png';
const releaseYearText = computed(() => {
  const year = film.value?.releaseYear;
  return year ? `Год выпуска: ${year}` : 'Год не указан';
});

const openUpdateModal = (value: FilmItem | undefined) => {
  if (!value) return;
  Object.assign(updateFilmForm, {
    id: '',
    name: '',
    description: '',
    releaseYear: '',
    posterUrl: '',
    newPosterImage: null,
  });
  Object.assign(updateFilmForm, value);
  isOpenUpdateFilmModal.value = true;
};
const {
  data: film,
  error,
  execute,
} = await useAsyncData<FilmItem>(`film-${filmId}`, async () => {
  try {
    return await $fetch(`http://localhost:3000/films/${filmId}`);
  } catch (e: any) {
    // если статус 404 — createError 404
    // ошибка пробрасывается в error useAsyncData а не выбрасывается наружу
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

const deleteFilm = async (filmId: number | undefined) => {
  if (!filmId) return;
  try {
    await $fetch(`http://localhost:3000/films/${filmId}`, {
      method: 'DELETE',
    });
    navigateTo('/');
  } catch (e) {
    console.error(e);
  }
};

const updateFilm = async (filmId: number) => {
  const formData = new FormData();
  formData.append('name', updateFilmForm.name);
  formData.append('description', updateFilmForm.description);
  formData.append('releaseYear', updateFilmForm.releaseYear);
  if (updateFilmForm.newPosterImage)
    formData.append('poster', updateFilmForm.newPosterImage);
  try {
    await $fetch(`http://localhost:3000/films/${filmId}`, {
      method: 'PATCH',
      body: formData,
    });
    isOpenUpdateFilmModal.value = false;
    Object.assign(updateFilmForm, {
      id: '',
      name: '',
      description: '',
      releaseYear: '',
      posterUrl: '',
      newPosterImage: null,
    });
    await execute();
  } catch (e) {
    console.error(e);
  }
};

const uploadFrames = async (filmId: string | undefined) => {
  if (!frameFiles.value || !frameFiles.value?.length || !filmId) return;
  const formData = new FormData();
  for (const file of frameFiles.value ?? []) {
    formData.append('images', file);
  }

  try {
    await $fetch(`http://localhost:3000/films/${filmId}/images`, {
      method: 'POST',
      body: formData,
    });
    isOpenUploadFramesFilmModal.value = false;
    frameFiles.value = null;
    await execute();
  } catch (e) {
    console.error(e);
  }
};

const deleteFilmFrame = async (filmId?: string, frameId?: string) => {
  if (!filmId || !frameId) return;
  try {
    await $fetch(`http://localhost:3000/films/${filmId}/images/${frameId}`, {
      method: 'DELETE',
    });
    await execute();
  } catch (e) {
    console.error(e);
  }
};
</script>
