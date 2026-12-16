<template>
  <UModal v-model:open="open" title="Новый фильм">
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
        <UFileUpload
          v-model="form.posterImage"
          label="Постер"
          description="PNG, JPG"
          accept="image/*"
          position="outside"
          class="w-full gap-3"
          :ui="{
            base: 'min-h-28',
            files: 'w-full',
            file: 'relative inset-auto flex h-56 w-full items-center justify-center rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-deep)] p-3',
            fileLeadingAvatar: 'h-full w-full rounded-none bg-transparent [&_img]:object-contain',
            fileTrailingButton: 'top-2 end-2 size-8 justify-center',
          }"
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

const emit = defineEmits<{
  success: [];
}>();

const pending = ref(false);

const form = reactive({
  name: '',
  description: '',
  releaseYear: '',
  posterImage: null as File | null,
});

const resetForm = () => {
  Object.assign(form, {
    name: '',
    description: '',
    releaseYear: '',
    posterImage: null,
  });
};

const submit = async () => {
  const formData = new FormData();
  formData.append('name', form.name);
  formData.append('description', form.description);
  formData.append('releaseYear', form.releaseYear);
  if (form.posterImage) formData.append('poster', form.posterImage);

  pending.value = true;
  try {
    const res = await fetchClient<FilmItem>('/films', {
      method: 'POST',
      body: formData,
    });

    if (res.id) {
      open.value = false;
      resetForm();
      emit('success');
    }
  } catch (e) {
    console.error(e);
  } finally {
    pending.value = false;
  }
};
</script>
