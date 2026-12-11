<template>
  <div class="mx-auto flex min-h-[70dvh] max-w-md flex-col justify-center">
    <section
      class="rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)]/80 p-6 sm:p-8"
    >
      <h1 class="text-3xl font-extrabold tracking-tight">Регистрация</h1>
      <p class="mt-2 text-sm text-[var(--color-ink-soft)]">
        Создайте аккаунт для своей фильмотеки.
      </p>

      <form
        class="mt-6 flex flex-col gap-4"
        autocomplete="off"
        @submit.prevent="onSubmit"
      >
        <UFormField label="Имя пользователя" :ui="{ label: 'font-semibold' }">
          <UInput
            v-model="form.username"
            type="text"
            name="username"
            autocomplete="off"
            placeholder="username"
            class="w-full"
            size="lg"
            :disabled="pending"
          />
        </UFormField>

        <UFormField label="Email" :ui="{ label: 'font-semibold' }">
          <UInput
            v-model="form.email"
            type="email"
            name="email"
            autocomplete="off"
            placeholder="you@example.com"
            class="w-full"
            size="lg"
            :disabled="pending"
          />
        </UFormField>

        <UFormField label="Пароль" :ui="{ label: 'font-semibold' }">
          <UInput
            v-model="form.password"
            type="password"
            name="password"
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

        <UButton
          type="submit"
          label="Создать аккаунт"
          class="film-action mt-2 w-full justify-center"
          size="lg"
          :loading="pending"
          :disabled="pending"
        />
      </form>

      <p class="mt-6 text-center text-sm text-[var(--color-ink-soft)]">
        Уже есть профиль?
        <NuxtLink
          to="/auth"
          class="font-semibold text-[var(--color-accent)] hover:text-[var(--color-accent-deep)]"
        >
          Войти
        </NuxtLink>
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '~/composables/useAuth';

definePageMeta({
  middleware: 'guest',
});

const { register } = useAuth();

const pending = ref(false);
const errorMessage = ref('');

const form = reactive({
  username: '',
  email: '',
  password: '',
});

const onSubmit = async () => {
  errorMessage.value = '';
  if (!form.username.trim() || !form.email.trim() || !form.password) {
    errorMessage.value = 'Заполните все поля';
    return;
  }

  pending.value = true;
  try {
    await register({
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
    });
    await navigateTo('/');
  } catch (e: any) {
    errorMessage.value = e?.message || 'Не удалось зарегистрироваться';
  } finally {
    pending.value = false;
  }
};
</script>
