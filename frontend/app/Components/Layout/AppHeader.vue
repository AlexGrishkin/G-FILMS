<template>
  <header
    class="sticky top-0 z-40 border-b border-[var(--color-line)]/80 bg-[var(--color-paper)]/85 backdrop-blur-md"
  >
    <div
      class="mx-auto flex max-w-7xl items-center gap-1 px-3 py-2 sm:gap-5 sm:px-6 sm:py-3 lg:px-8"
    >
      <NuxtLink
        :to="user ? '/' : '/auth'"
        class="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap text-lg font-extrabold tracking-tight text-[var(--color-ink)] sm:gap-2 sm:text-2xl"
      >
        <UIcon
          name="i-lucide-clapperboard"
          class="size-5 text-[var(--color-accent)] sm:size-6"
          aria-hidden="true"
        />
        G-FILMS
      </NuxtLink>

      <nav
        v-if="user"
        class="hidden shrink-0 items-center sm:flex"
        aria-label="Основное меню"
      >
        <UButton
          to="/"
          color="neutral"
          variant="ghost"
          icon="i-lucide-layout-grid"
          aria-label="Каталог"
          class="size-11 justify-center sm:h-11 sm:w-auto"
        >
          <span>Каталог</span>
        </UButton>
      </nav>

      <div class="ml-auto hidden min-w-0 items-center gap-2 sm:flex">
        <template v-if="user">
          <UButton
            to="/profile"
            color="neutral"
            variant="ghost"
            :aria-label="'Профиль: ' + user.username"
            class="h-11 min-w-0 justify-center gap-2 px-2 sm:px-3"
          >
            <UserAvatar
              :src="user.avatarUrl"
              :name="user.username"
              size="sm"
            />
            <span class="hidden max-w-36 truncate sm:inline">{{ user.username }}</span>
          </UButton>
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-log-out"
            aria-label="Выйти"
            class="size-11 shrink-0 justify-center sm:h-11 sm:w-auto"
            :loading="logoutPending"
            @click="onLogout"
          >
            <span class="hidden sm:inline">Выйти</span>
          </UButton>
        </template>
        <template v-else-if="ready">
          <UButton to="/auth" color="neutral" variant="ghost" label="Войти" class="min-h-11 px-2 sm:px-3" />
          <UButton
            to="/register"
            color="primary"
            variant="soft"
            label="Регистрация"
            class="min-h-11 px-2 sm:px-3"
          />
        </template>
      </div>

      <USlideover
        v-if="user || ready"
        title="Меню"
        side="right"
        :close="{ 'aria-label': 'Закрыть меню' }"
        :ui="{
          overlay: 'bg-black/65 backdrop-blur-sm',
          content: 'w-[min(22rem,90vw)] max-w-none rounded-l-2xl bg-[var(--color-paper)]',
          header: 'border-b border-[var(--color-line)] px-5 py-5',
          title: 'text-xl font-extrabold tracking-tight',
          close: 'size-11 justify-center',
          body: 'p-4',
        }"
      >
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-menu"
          aria-label="Меню"
          class="ml-auto size-11 justify-center rounded-xl border border-[var(--color-line)] sm:hidden"
        />

        <template #body="{ close }">
          <div class="flex flex-col gap-4">
            <NuxtLink
              v-if="user"
              to="/profile"
              class="flex items-center gap-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper-deep)]/70 px-3 py-3"
              @click="close"
            >
              <UserAvatar
                :src="user.avatarUrl"
                :name="user.username"
                size="md"
              />
              <span class="min-w-0">
                <span class="block truncate text-base font-extrabold text-[var(--color-ink)]">
                  {{ user.username }}
                </span>
                <span class="mt-0.5 block truncate text-sm text-[var(--color-ink-soft)]">
                  {{ user.email }}
                </span>
              </span>
            </NuxtLink>

            <nav aria-label="Основное меню" class="grid gap-2 [&>a]:min-h-12 [&>a]:rounded-xl [&>a]:px-3 [&>a]:text-base">
              <template v-if="user">
                <UButton to="/" color="neutral" variant="ghost" icon="i-lucide-layout-grid" label="Каталог" class="min-h-11" @click="close" />
                <UButton color="error" variant="ghost" icon="i-lucide-log-out" label="Выйти" class="mt-2 min-h-12 rounded-xl px-3 text-base" :loading="logoutPending" @click="onLogout().then(close)" />
              </template>
              <template v-else>
                <UButton to="/auth" color="neutral" variant="ghost" icon="i-lucide-log-in" label="Войти" class="min-h-11" @click="close" />
                <UButton to="/register" color="primary" variant="ghost" icon="i-lucide-user-plus" label="Регистрация" class="min-h-11" @click="close" />
              </template>
            </nav>
          </div>
        </template>
      </USlideover>
    </div>
  </header>
</template>

<script setup lang="ts">
import UserAvatar from '~/Components/Profile/UserAvatar.vue';
import { useAuth } from '~/composables/useAuth';

const { user, ready, fetchMe, logout } = useAuth();
const logoutPending = ref(false);

onMounted(() => {
  if (!ready.value) {
    fetchMe();
  }
});

const onLogout = async () => {
  logoutPending.value = true;
  try {
    await logout();
    await navigateTo('/auth');
  } finally {
    logoutPending.value = false;
  }
};
</script>
