<template>
  <UModal v-model:open="open" title="Смена пароля">
    <template #content>
      <form
        class="film-dialog flex flex-col gap-4 p-5 sm:p-7"
        autocomplete="off"
        @submit.prevent="savePassword"
      >
        <div>
          <h2 class="font-display text-xl font-semibold">Смена пароля</h2>
          <p class="mt-1 text-sm text-[var(--color-ink-soft)]">
            Введите текущий пароль и новый.
          </p>
        </div>

        <UFormField label="Текущий пароль" :ui="{ label: 'font-semibold' }">
          <UInput
            v-model="oldPassword"
            type="password"
            name="oldPassword"
            autocomplete="current-password"
            placeholder="••••••••"
            class="w-full"
            size="lg"
            :disabled="pending"
          />
        </UFormField>

        <UFormField label="Новый пароль" :ui="{ label: 'font-semibold' }">
          <UInput
            v-model="newPassword"
            type="password"
            name="newPassword"
            autocomplete="new-password"
            placeholder="••••••••"
            class="w-full"
            size="lg"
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

const oldPassword = ref('');
const newPassword = ref('');
const pending = ref(false);
const errorMessage = ref('');

const resetForm = () => {
  oldPassword.value = '';
  newPassword.value = '';
  errorMessage.value = '';
};

const savePassword = async () => {
  if (!oldPassword.value || !newPassword.value) {
    errorMessage.value = 'Заполните оба поля';
    return;
  }

  pending.value = true;
  errorMessage.value = '';
  try {
    await fetchClient('/auth/password', {
      method: 'POST',
      body: {
        oldPassword: oldPassword.value,
        newPassword: newPassword.value,
      },
    });
    open.value = false;
  } catch (error: any) {
    errorMessage.value = error?.message || 'Не удалось сменить пароль';
  } finally {
    pending.value = false;
  }
};

watch(open, (isOpen) => {
  if (!isOpen) resetForm();
});
</script>
