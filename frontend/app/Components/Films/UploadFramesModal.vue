<template>
  <UModal v-model:open="open" title="Загрузка кадров">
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
            @click="open = false"
          />
          <UButton
            label="Загрузить"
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

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
  filmId?: number | string | null;
}>();

const emit = defineEmits<{
  success: [];
}>();

const frameFiles = ref<File[] | null>(null);
const pending = ref(false);

watch(open, (isOpen) => {
  if (!isOpen) frameFiles.value = null;
});

const submit = async () => {
  if (!props.filmId || !frameFiles.value?.length) return;

  const formData = new FormData();
  for (const file of frameFiles.value) {
    formData.append('images', file);
  }

  pending.value = true;
  try {
    await fetchClient(`/films/${props.filmId}/images`, {
      method: 'POST',
      body: formData,
    });
    open.value = false;
    frameFiles.value = null;
    emit('success');
  } catch (e) {
    console.error(e);
  } finally {
    pending.value = false;
  }
};
</script>
