<template>
  <UModal v-model:open="open" title="Редактирование">
    <template #content>
      <div class="film-dialog flex flex-col gap-4 p-5 sm:p-7">
        <div>
          <h2 class="font-display text-xl font-semibold">Редактирование</h2>
          <p class="mt-1 text-sm text-[var(--color-ink-soft)]">
            Текст можно обновить без смены постера.
          </p>
        </div>
        <UFormField label="Название" :ui="{ label: 'font-semibold' }">
          <UInput
            v-model="form.name"
            placeholder="Например, Северный свет"
            class="w-full"
            size="lg"
          />
        </UFormField>
        <UFormField label="Описание" :ui="{ label: 'font-semibold' }">
          <UTextarea
            v-model="form.description"
            placeholder="Коротко о сюжете"
            class="w-full"
            :rows="4"
            autoresize
          />
        </UFormField>
        <UFormField label="Год выпуска" :ui="{ label: 'font-semibold' }">
          <UInput
            v-model="form.releaseYear"
            placeholder="Например, 2022"
            class="w-full"
            size="lg"
          />
        </UFormField>
        <figure
          v-if="form.posterUrl"
          class="flex justify-center rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-deep)] p-4"
        >
          <NuxtImg
            :src="form.posterUrl"
            alt="Текущий постер фильма"
            class="h-auto max-h-56 w-auto max-w-full rounded-lg object-contain shadow-lg"
          />
        </figure>
        <UFileUpload
          v-model="form.newPosterImage"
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
            @click="open = false"
          />
          <UButton
            label="Сохранить"
            class="film-action"
            :loading="pending"
            @click="submit"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { fetchClient } from '~/composables/useFetchClient';
import type { FilmItem } from '~/types/film';

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
  film?: FilmItem | null;
}>();

const emit = defineEmits<{
  success: [];
}>();

const pending = ref(false);

const form = reactive({
  id: 0,
  name: '',
  description: '',
  releaseYear: '',
  posterUrl: '',
  newPosterImage: null as File | null,
});

watch(
  () => [open.value, props.film] as const,
  ([isOpen, film]) => {
    if (!isOpen || !film) return;
    Object.assign(form, {
      id: film.id,
      name: film.name ?? '',
      description: film.description ?? '',
      releaseYear: film.releaseYear ?? '',
      posterUrl: film.posterUrl ?? '',
      newPosterImage: null,
    });
  },
);

const submit = async () => {
  if (!form.id) return;

  const formData = new FormData();
  formData.append('name', form.name);
  formData.append('description', form.description);
  formData.append('releaseYear', form.releaseYear);
  if (form.newPosterImage) formData.append('poster', form.newPosterImage);

  pending.value = true;
  try {
    await fetchClient(`/films/${form.id}`, {
      method: 'PATCH',
      body: formData,
    });
    open.value = false;
    emit('success');
  } catch (e) {
    console.error(e);
  } finally {
    pending.value = false;
  }
};
</script>
