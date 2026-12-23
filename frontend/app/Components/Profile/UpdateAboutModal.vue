<template>
  <UModal v-model:open="open" title="Обо мне">
    <template #content>
      <form
        class="film-dialog flex flex-col gap-4 p-5 sm:p-7"
        @submit.prevent="saveAbout"
      >
        <div>
          <h2 class="font-display text-xl font-semibold">Обо мне</h2>
          <p class="mt-1 text-sm text-[var(--color-ink-soft)]">
            Коротко расскажите о себе. Поле можно оставить пустым.
          </p>
        </div>

        <UFormField label="Описание" :ui="{ label: 'font-semibold' }">
          <UTextarea
            ref="aboutInputRef"
            v-model="aboutDraft"
            name="aboutText"
            autocomplete="off"
            placeholder="Пока нет описания"
            class="w-full"
            :rows="5"
            autoresize
            :disabled="pending"
          />
        </UFormField>

        <p v-if="errorMessage" class="text-sm text-[var(--color-danger)]">
          {{ errorMessage }}
        </p>

        <div class="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <UButton
            type="button"
            color="neutral"
            variant="ghost"
            icon="i-lucide-x"
            label="Отмена"
            class="min-h-11 justify-center"
            :disabled="pending"
            @click="open = false"
          />
          <UButton
            type="submit"
            icon="i-lucide-check"
            label="Сохранить"
            class="film-action min-h-11 justify-center"
            :loading="pending"
            :disabled="pending"
          />
        </div>
      </form>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { fetchClient } from '~/composables/useFetchClient';

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
  aboutMe: string | null;
}>();

const emit = defineEmits<{
  success: [];
}>();

const aboutDraft = ref('');
const pending = ref(false);
const errorMessage = ref('');
const aboutInputRef = ref<{ textareaRef: HTMLTextAreaElement | null } | null>(
  null,
);

const saveAbout = async () => {
  pending.value = true;
  errorMessage.value = '';
  try {
    await fetchClient('/profile/update-about', {
      method: 'PATCH',
      body: { aboutText: aboutDraft.value },
    });
    open.value = false;
    emit('success');
  } catch (error: any) {
    errorMessage.value = error?.message || 'Не удалось сохранить описание';
  } finally {
    pending.value = false;
  }
};

watch(open, async (isOpen) => {
  if (!isOpen) {
    errorMessage.value = '';
    return;
  }

  aboutDraft.value = props.aboutMe ?? '';
  errorMessage.value = '';
  await nextTick();
  aboutInputRef.value?.textareaRef?.focus();
});
</script>
