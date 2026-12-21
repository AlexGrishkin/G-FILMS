<template>
  <div class="mx-auto w-full max-w-2xl">
    <section
      class="overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)]/80"
    >
      <div
        class="relative h-24 bg-linear-to-br from-[#2a3828] via-[var(--color-paper)] to-[var(--color-paper-deep)] sm:h-36"
        aria-hidden="true"
      />

      <div class="relative px-4 pb-6 sm:px-8 sm:pb-9">
        <div
          class="-mt-16 flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6"
        >
          <UserAvatar
            :src="user?.avatarUrl"
            :name="user?.username"
            size="lg"
            class="ring-4 ring-[var(--color-paper)] sm:hidden"
          />
          <div class="relative hidden shrink-0 sm:block">
            <button
              type="button"
              class="group relative block rounded-full ring-4 ring-[var(--color-paper)]"
              aria-label="Загрузить фото"
              @click="isOpenUpdateAvatarModal = true"
            >
              <UserAvatar
                :src="user?.avatarUrl"
                :name="user?.username"
                size="lg"
              />
              <span
                class="absolute inset-0 flex items-center justify-center rounded-full bg-white/35 text-white opacity-0 transition-opacity group-hover:opacity-100 group-active:opacity-100 group-focus-visible:opacity-100"
              >
                <UIcon
                  name="i-lucide-camera"
                  class="size-8 drop-shadow sm:size-9"
                  aria-hidden="true"
                />
              </span>
            </button>
            <button
              v-if="user?.avatarUrl"
              type="button"
              class="absolute top-[14.64%] left-[85.36%] z-10 inline-flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--color-line)] bg-[var(--color-paper)] text-[var(--color-danger)] shadow-md hover:bg-[var(--color-paper-deep)] disabled:opacity-60"
              aria-label="Удалить фото"
              :disabled="deletePending"
              @click="deleteAvatar"
            >
              <UIcon
                name="i-lucide-trash-2"
                class="size-4"
                aria-hidden="true"
              />
            </button>
          </div>

          <div class="min-w-0 flex-1 text-center sm:text-left">
            <div
              v-if="!isEditingName"
              class="flex items-center justify-center gap-3 sm:justify-start"
            >
              <h1
                class="m-0 min-w-0 truncate text-2xl font-extrabold leading-none tracking-tight sm:text-4xl"
              >
                {{ user?.username }}
              </h1>
              <button
                type="button"
                class="inline-flex size-8 shrink-0 translate-y-px items-center justify-center rounded-md text-[var(--color-ink)] hover:bg-white/10"
                aria-label="Изменить имя"
                @click="startEditName"
              >
                <UIcon
                  name="i-lucide-pencil"
                  class="block size-5"
                  aria-hidden="true"
                />
              </button>
            </div>
            <form
              v-else
              class="flex w-full flex-col gap-2"
              @submit.prevent="saveUsername"
            >
              <UInput
                v-model="nameDraft"
                type="text"
                name="username"
                autocomplete="off"
                placeholder="Имя пользователя"
                class="w-full"
                size="lg"
                :disabled="namePending"
              />
              <p v-if="nameError" class="text-sm text-[var(--color-danger)]">
                {{ nameError }}
              </p>
              <div
                class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-start"
              >
                <UButton
                  type="button"
                  color="neutral"
                  variant="ghost"
                  label="Отмена"
                  class="min-h-11 w-full justify-center sm:w-auto"
                  :disabled="namePending"
                  @click="cancelEditName"
                />
                <UButton
                  type="submit"
                  label="Сохранить"
                  class="film-action min-h-11 w-full justify-center sm:w-auto"
                  :loading="namePending"
                  :disabled="namePending"
                />
              </div>
            </form>
            <p class="mt-1 break-all text-sm text-[var(--color-ink-soft)]">
              {{ user?.email }}
            </p>

            <div class="mt-4 flex w-full flex-col gap-2 sm:hidden">
              <UButton
                color="primary"
                variant="soft"
                icon="i-lucide-camera"
                label="Загрузить фото"
                class="min-h-11 w-full justify-center"
                @click="isOpenUpdateAvatarModal = true"
              />
              <UButton
                v-if="user?.avatarUrl"
                color="error"
                variant="ghost"
                icon="i-lucide-trash-2"
                label="Удалить фото"
                class="min-h-11 w-full justify-center"
                :loading="deletePending"
                @click="deleteAvatar"
              />
            </div>
          </div>
        </div>

        <section class="mt-8 border-t border-[var(--color-line)] pt-6">
          <h2
            class="text-sm font-semibold uppercase tracking-wide text-[var(--color-ink-soft)]"
          >
            Обо мне
          </h2>
          <p
            class="mt-3 text-sm leading-relaxed text-[var(--color-ink-soft)] sm:text-base"
          >
            Пока нет описания
          </p>
        </section>

        <section class="mt-6 border-t border-[var(--color-line)] pt-6">
          <h2
            class="text-sm font-semibold uppercase tracking-wide text-[var(--color-ink-soft)]"
          >
            Любимые жанры
          </h2>
          <ul class="mt-3 flex flex-wrap gap-2">
            <li
              v-for="genre in favoriteGenres"
              :key="genre"
              class="rounded-full border border-[var(--color-accent)]/35 bg-[var(--color-accent)]/10 px-3 py-1.5 text-sm font-semibold text-[var(--color-accent)]"
            >
              {{ genre }}
            </li>
          </ul>
        </section>
      </div>
    </section>
    <UModal>
      <UButton>Открыть</UButton>
      <template #body>
        <ul v-if="genres && genres?.length" class="mt-3 flex flex-wrap gap-2">
          <li
            v-for="genre in genres"
            :key="genre.id"
            class="rounded-full border border-[var(--color-accent)]/35 bg-[var(--color-accent)]/10 px-3 py-1.5 text-sm font-semibold text-[var(--color-accent)]"
          >
            {{ genre.genreName }}
          </li>
        </ul>
        <div v-else>Жанры недоступны</div>
      </template>
    </UModal>
  </div>

  <UpdateAvatarModal
    v-model:open="isOpenUpdateAvatarModal"
    @success="fetchMe"
  />
</template>

<script setup lang="ts">
import UserAvatar from '~/components/Profile/UserAvatar.vue';
import UpdateAvatarModal from '~/components/Profile/UpdateAvatarModal.vue';
import { useAuth } from '~/composables/useAuth';
import { fetchClient } from '~/composables/useFetchClient';

definePageMeta({
  middleware: 'auth',
});

interface Genres {
  id: number;
  genreName: string;
  imageUrl: string | null;
}

const { user, fetchMe } = useAuth();

const favoriteGenres = ['Боевики', 'Триллеры'];

const isOpenUpdateAvatarModal = ref(false);
const deletePending = ref(false);

const isEditingName = ref(false);
const nameDraft = ref('');
const namePending = ref(false);
const nameError = ref('');

const startEditName = () => {
  nameDraft.value = user.value?.username ?? '';
  nameError.value = '';
  isEditingName.value = true;
};

const cancelEditName = () => {
  isEditingName.value = false;
  nameError.value = '';
};

const saveUsername = async () => {
  const username = nameDraft.value.trim();
  if (!username) {
    nameError.value = 'Имя пользователя обязательно';
    return;
  }

  namePending.value = true;
  nameError.value = '';
  try {
    await fetchClient('/profile/update-username', {
      method: 'PATCH',
      body: { username },
    });
    await fetchMe();
    isEditingName.value = false;
  } catch (error: any) {
    nameError.value = error?.message || 'Не удалось сохранить имя';
  } finally {
    namePending.value = false;
  }
};

const deleteAvatar = async () => {
  deletePending.value = true;
  try {
    await fetchClient('/profile/delete-avatar', {
      method: 'DELETE',
    });
    await fetchMe();
  } catch (error) {
    console.error(error);
  } finally {
    deletePending.value = false;
  }
};

const { data: genres } = await useAsyncData<Genres[] | undefined>(
  'genres',
  async () => {
    try {
      return await fetchClient<Genres[]>('/genres');
    } catch (error) {
      console.error(error);
    }
  },
);
</script>
