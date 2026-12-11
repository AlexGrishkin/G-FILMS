<template>
  <div class="mx-auto flex min-h-[70dvh] max-w-md flex-col justify-center">
    <section
      class="rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)]/80 p-6 sm:p-8"
    >
      <h1 class="text-3xl font-extrabold tracking-tight">Вход</h1>
      <p class="mt-2 text-sm text-[var(--color-ink-soft)]">
        Войдите в личную фильмотеку G-FILMS.
      </p>

      <form
        class="mt-6 flex flex-col gap-4"
        autocomplete="off"
        @submit.prevent="onSubmit"
      >
        <UFormField label="Логин или email" :ui="{ label: 'font-semibold' }">
          <UInput
            v-model="form.login"
            type="text"
            name="login"
            autocomplete="off"
            placeholder="username или email"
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
          label="Войти"
          class="film-action mt-2 w-full justify-center"
          size="lg"
          :loading="pending"
          :disabled="pending"
        />
      </form>

      <p class="mt-6 text-center text-sm text-[var(--color-ink-soft)]">
        Нет профиля?
        <NuxtLink
          to="/register"
          class="font-semibold text-[var(--color-accent)] hover:text-[var(--color-accent-deep)]"
        >
          Зарегистрироваться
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

const { login } = useAuth();

const pending = ref(false);
const errorMessage = ref('');

const form = reactive({
  login: '',
  password: '',
});

const onSubmit = async () => {
  errorMessage.value = '';
  if (!form.login.trim() || !form.password) {
    errorMessage.value = 'Введите логин и пароль';
    return;
  }

  pending.value = true;
  try {
    await login({
      login: form.login.trim(),
      password: form.password,
    });
    await navigateTo('/');
  } catch (e: any) {
    errorMessage.value = e?.message || 'Не удалось войти';
  } finally {
    pending.value = false;
  }
};
</script>
