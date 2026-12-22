<template>
  <UModal v-model:open="open" title="Имя пользователя">
    <template #content>
      <form
        class="film-dialog flex flex-col gap-4 p-5 sm:p-7"
        @submit.prevent="saveUsername"
      >
        <div>
          <h2 class="font-display text-xl font-semibold">Имя пользователя</h2>
          <p class="mt-1 text-sm text-[var(--color-ink-soft)]">
            Так вас будут видеть в профиле.
          </p>
        </div>

        <UFormField label="Новое имя" :ui="{ label: 'font-semibold' }">
          <UInput
            ref="usernameInputRef"
            v-model="usernameDraft"
            type="text"
            name="username"
            autocomplete="off"
            placeholder="Имя пользователя"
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

const props = defineProps<{
  username: string;
}>();

const emit = defineEmits<{
  success: [];
}>();

const usernameDraft = ref('');
const pending = ref(false);
const errorMessage = ref('');
const usernameInputRef = ref<{ inputRef: HTMLInputElement | null } | null>(
  null,
);

const saveUsername = async () => {
  const username = usernameDraft.value.trim();
  if (!username) {
    errorMessage.value = 'Имя пользователя обязательно';
    return;
  }

  pending.value = true;
  errorMessage.value = '';
  try {
    await fetchClient('/profile/update-username', {
      method: 'PATCH',
      body: { username },
    });
    open.value = false;
    emit('success');
  } catch (error: any) {
    errorMessage.value = error?.message || 'Не удалось сохранить имя';
  } finally {
    pending.value = false;
  }
};

watch(open, async (isOpen) => {
  if (!isOpen) {
    errorMessage.value = '';
    return;
  }

  usernameDraft.value = props.username;
  errorMessage.value = '';
  await nextTick();
  const input = usernameInputRef.value?.inputRef;
  if (!input) return;
  input.focus();
  const caret = input.value.length;
  input.setSelectionRange(caret, caret);
});
</script>
