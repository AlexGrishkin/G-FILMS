<template>
  <div class="mx-auto max-w-2xl">
    <section
      class="overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)]/80"
    >
      <div
        class="relative h-28 bg-linear-to-br from-[#2a3828] via-[var(--color-paper)] to-[var(--color-paper-deep)] sm:h-36"
        aria-hidden="true"
      />

      <div class="relative px-5 pb-7 sm:px-8 sm:pb-9">
        <div class="-mt-14 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end sm:gap-6">
          <div
            class="flex size-28 shrink-0 items-center justify-center rounded-2xl border-2 border-[var(--color-paper-deep)] bg-linear-to-br from-[#3a4a35] to-[#1c221c] shadow-lg sm:size-32"
            role="img"
            :aria-label="avatarLabel"
          >
            <div class="flex flex-col items-center gap-1 text-center">
              <UIcon
                name="i-lucide-user-round"
                class="size-12 text-[var(--color-accent)]/90 sm:size-14"
                aria-hidden="true"
              />
              <span class="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-ink-soft)]">
                Нет фото
              </span>
            </div>
          </div>

          <div class="min-w-0 pb-1">
            <h1 class="truncate text-3xl font-extrabold tracking-tight sm:text-4xl">
              {{ user?.username }}
            </h1>
            <p class="mt-1 text-sm text-[var(--color-ink-soft)]">
              Личный профиль G-FILMS
            </p>
          </div>
        </div>

        <dl class="mt-8 grid gap-4 sm:grid-cols-2">
          <div
            class="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-deep)]/60 px-4 py-3"
          >
            <dt class="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-soft)]">
              Логин
            </dt>
            <dd class="mt-1 break-all text-base font-semibold text-[var(--color-ink)]">
              {{ user?.username }}
            </dd>
          </div>
          <div
            class="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-deep)]/60 px-4 py-3"
          >
            <dt class="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-soft)]">
              Почта
            </dt>
            <dd class="mt-1 break-all text-base font-semibold text-[var(--color-ink)]">
              {{ user?.email }}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '~/composables/useAuth';

definePageMeta({
  middleware: 'auth',
});

const { user } = useAuth();

const avatarLabel = computed(
  () => `Аватар ${user.value?.username || 'пользователя'}: фото не загружено`,
);
</script>
