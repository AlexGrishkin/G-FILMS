<template>
  <UApp>
    <div class="min-h-dvh flex flex-col">
      <header
        class="sticky top-0 z-40 border-b border-[var(--color-line)]/80 bg-[var(--color-paper)]/85 backdrop-blur-md"
      >
        <div
          class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
        >
          <NuxtLink
            to="/"
            class="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-[var(--color-ink)] sm:text-2xl"
          >
            <UIcon name="i-lucide-clapperboard" class="size-6 text-[var(--color-accent)]" aria-hidden="true" />
            G-FILMS
          </NuxtLink>
          <nav aria-label="Основное меню">
            <UButton to="/" color="neutral" variant="ghost" label="Каталог" />
          </nav>
        </div>
      </header>

      <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <NuxtPage />
      </main>
    </div>
  </UApp>
</template>
