<template>
  <UModal
    v-model:open="open"
    title="Любимые жанры"
    :ui="{ content: 'sm:max-w-xl' }"
  >
    <template #content>
      <div class="film-dialog flex flex-col gap-5 p-5 sm:p-7">
        <div>
          <h2 class="font-display text-xl font-semibold">Любимые жанры</h2>
          <p class="mt-1 text-sm text-[var(--color-ink-soft)]">
            Нажмите жанр, чтобы добавить его в список. Новые жанры сохранятся
            после кнопки «Сохранить».
          </p>
        </div>

        <section>
          <h3
            class="text-sm font-semibold uppercase tracking-wide text-[var(--color-ink-soft)]"
          >
            Можно добавить
          </h3>
          <div
            v-if="availableGenres.length"
            class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            <button
              v-for="genre in availableGenres"
              :key="genre.id"
              type="button"
              class="group flex min-h-12 items-center justify-between gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-deep)] px-3 py-2.5 text-left transition-colors hover:border-[var(--color-accent)]/55 hover:bg-[var(--color-accent)]/10 disabled:opacity-60"
              :disabled="pending"
              @click="addGenre(genre.id, genre.genreName)"
            >
              <span
                class="min-w-0 truncate text-sm font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent)]"
              >
                {{ genre.genreName }}
              </span>
              <span
                class="inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-[var(--color-line)] text-[var(--color-ink-soft)] transition-colors group-hover:border-[var(--color-accent)]/50 group-hover:bg-[var(--color-accent)] group-hover:text-[#141a0c]"
              >
                <UIcon
                  name="i-lucide-plus"
                  class="size-3.5"
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>
          <p
            v-else
            class="mt-3 text-sm text-[var(--color-ink-soft)]"
          >
            {{
              catalogGenres.length
                ? 'Все жанры уже в списке'
                : 'Жанры недоступны'
            }}
          </p>
        </section>

        <section class="border-t border-[var(--color-line)] pt-4">
          <h3
            class="text-sm font-semibold uppercase tracking-wide text-[var(--color-ink-soft)]"
          >
            Выбрано
          </h3>
          <div
            v-if="selectedGenres.length"
            class="mt-3 flex flex-wrap gap-2"
          >
            <UButton
              v-for="genre in selectedGenres"
              :key="genre.id"
              color="primary"
              variant="outline"
              size="sm"
              trailing-icon="i-lucide-x"
              :label="genre.genreName"
              class="rounded-full border border-[var(--color-accent)]/35 bg-[var(--color-accent)]/10 px-3 py-1.5 text-sm font-semibold text-[var(--color-accent)] ring-0 hover:bg-[var(--color-accent)]/20"
              :disabled="pending"
              @click="deleteGenre(genre.id)"
            />
          </div>
          <p
            v-else
            class="mt-3 text-sm text-[var(--color-ink-soft)]"
          >
            Пока ничего не выбрано
          </p>
        </section>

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
            type="button"
            icon="i-lucide-check"
            label="Сохранить"
            class="film-action min-h-11 justify-center"
            :loading="pending"
            :disabled="pending || !draftGenres.length"
            @click="saveGenres"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { fetchClient } from '~/composables/useFetchClient';

interface GenreOption {
  id: number;
  genreName: string;
}

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
  savedGenres: GenreOption[];
}>();

const emit = defineEmits<{
  success: [];
}>();

const catalogGenres = ref<GenreOption[]>([]);
const draftGenres = ref<GenreOption[]>([]);
const pending = ref(false);
const errorMessage = ref('');

const selectedGenres = computed(() => [
  ...props.savedGenres,
  ...draftGenres.value,
]);

const availableGenres = computed(() => {
  const selectedIds = selectedGenres.value.map((genre) => genre.id);
  return catalogGenres.value.filter((genre) => !selectedIds.includes(genre.id));
});

const loadCatalog = async () => {
  try {
    catalogGenres.value = await fetchClient<GenreOption[]>('/genres');
  } catch (error: any) {
    catalogGenres.value = [];
    errorMessage.value = error?.message || 'Не удалось загрузить жанры';
  }
};

const addGenre = (id: number, genreName: string) => {
  if (selectedGenres.value.some((genre) => genre.id === id)) return;
  draftGenres.value.push({ id, genreName });
};

const deleteGenre = async (id: number) => {
  const isDraftGenre = draftGenres.value.some((genre) => genre.id === id);
  if (isDraftGenre) {
    draftGenres.value = draftGenres.value.filter((genre) => genre.id !== id);
    return;
  }

  pending.value = true;
  errorMessage.value = '';
  try {
    await fetchClient('/profile/delete-genre', {
      method: 'DELETE',
      body: { genreId: id },
    });
    emit('success');
  } catch (error: any) {
    errorMessage.value = error?.message || 'Не удалось удалить жанр';
  } finally {
    pending.value = false;
  }
};

const saveGenres = async () => {
  if (!draftGenres.value.length) return;

  pending.value = true;
  errorMessage.value = '';
  try {
    await fetchClient('/profile/update-genres', {
      method: 'POST',
      body: {
        genresIds: draftGenres.value.map((genre) => genre.id),
      },
    });
    draftGenres.value = [];
    open.value = false;
    emit('success');
  } catch (error: any) {
    errorMessage.value = error?.message || 'Не удалось сохранить жанры';
  } finally {
    pending.value = false;
  }
};

watch(open, async (isOpen) => {
  if (!isOpen) {
    draftGenres.value = [];
    errorMessage.value = '';
    return;
  }

  draftGenres.value = [];
  errorMessage.value = '';
  await loadCatalog();
});
</script>
