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
              class="flex items-center justify-center gap-3 sm:justify-start"
            >
              <h1
                class="m-0 min-w-0 truncate text-2xl font-extrabold leading-none tracking-tight sm:text-4xl"
              >
                {{ user?.username }}
              </h1>
              <button
                type="button"
                class="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-[var(--color-ink)] hover:bg-white/10"
                aria-label="Изменить имя"
                @click="isOpenUpdateUsernameModal = true"
              >
                <UIcon
                  name="i-lucide-pencil"
                  class="block size-5"
                  aria-hidden="true"
                />
              </button>
            </div>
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
          <div class="flex items-center gap-2">
            <h2
              class="text-lg font-extrabold tracking-tight text-[var(--color-ink)]"
            >
              Обо мне
            </h2>
            <button
              type="button"
              class="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-[var(--color-ink-soft)] hover:bg-white/10 hover:text-[var(--color-ink)]"
              aria-label="Изменить описание"
              @click="isOpenUpdateAboutModal = true"
            >
              <UIcon
                name="i-lucide-pencil"
                class="block size-4"
                aria-hidden="true"
              />
            </button>
          </div>
          <p
            class="mt-3 max-w-prose text-sm leading-7 sm:text-[0.95rem]"
            :class="
              user?.aboutMe
                ? 'text-[#c5cbd2]'
                : 'text-[var(--color-ink-soft)]'
            "
          >
            {{ user?.aboutMe || 'Пока нет описания' }}
          </p>
        </section>

        <section class="mt-7 border-t border-[var(--color-line)] pt-6">
          <div class="flex items-center gap-2">
            <h2
              class="text-lg font-extrabold tracking-tight text-[var(--color-ink)]"
            >
              Любимые жанры
            </h2>
            <button
              type="button"
              class="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-[var(--color-ink-soft)] hover:bg-white/10 hover:text-[var(--color-ink)]"
              aria-label="Изменить любимые жанры"
              @click="isOpenUpdateGenresModal = true"
            >
              <UIcon
                name="i-lucide-pencil"
                class="block size-4"
                aria-hidden="true"
              />
            </button>
          </div>
          <ul
            v-if="user?.genres && user?.genres?.length"
            class="mt-3 flex flex-wrap gap-2"
          >
            <li
              v-for="genre in user.genres"
              :key="genre.id"
              class="rounded-full border border-[var(--color-accent)]/35 bg-[var(--color-accent)]/10 px-3 py-1.5 text-sm font-medium tracking-tight text-[var(--color-accent)]"
            >
              {{ genre.genreName }}
            </li>
          </ul>
          <p
            v-else
            class="mt-2 text-[0.95rem] leading-7 text-[var(--color-ink-soft)] sm:text-base"
          >
            Пока нет любимых жанров
          </p>
        </section>

        <section class="mt-7 border-t border-[var(--color-line)] pt-6">
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-key-round"
            label="Сменить пароль"
            class="min-h-10"
            @click="isOpenUpdatePasswordModal = true"
          />
        </section>
      </div>
    </section>
  </div>

  <UpdateAvatarModal
    v-model:open="isOpenUpdateAvatarModal"
    @success="refreshProfilePage"
  />

  <UpdateUsernameModal
    v-model:open="isOpenUpdateUsernameModal"
    :username="user?.username ?? ''"
    @success="refreshProfilePage"
  />

  <UpdateAboutModal
    v-model:open="isOpenUpdateAboutModal"
    :about-me="user?.aboutMe ?? null"
    @success="refreshProfilePage"
  />

  <UpdateGenresModal
    v-model:open="isOpenUpdateGenresModal"
    :saved-genres="user?.genres ?? []"
    @success="refreshProfilePage"
  />

  <UpdatePasswordModal v-model:open="isOpenUpdatePasswordModal" />
</template>

<script setup lang="ts">
import UserAvatar from '~/components/Profile/UserAvatar.vue';
import UpdateAvatarModal from '~/components/Profile/UpdateAvatarModal.vue';
import UpdateUsernameModal from '~/components/Profile/UpdateUsernameModal.vue';
import UpdateAboutModal from '~/components/Profile/UpdateAboutModal.vue';
import UpdateGenresModal from '~/components/Profile/UpdateGenresModal.vue';
import UpdatePasswordModal from '~/components/Profile/UpdatePasswordModal.vue';
import { useAuth } from '~/composables/useAuth';
import { fetchClient } from '~/composables/useFetchClient';

definePageMeta({
  middleware: 'auth',
});

export interface Profile {
  id: number;
  username: string;
  email: string;
  avatarUrl: string | null;
  aboutMe: string | null;
}

export interface ProfileGenre {
  id: number;
  genreName: string;
}

export interface FullProfile extends Profile {
  genres: ProfileGenre[];
}

const { fetchMe } = useAuth();

const isOpenUpdateAvatarModal = ref(false);
const isOpenUpdateUsernameModal = ref(false);
const isOpenUpdateAboutModal = ref(false);
const isOpenUpdateGenresModal = ref(false);
const isOpenUpdatePasswordModal = ref(false);
const deletePending = ref(false);

const refreshProfilePage = async () => {
  await Promise.all([refreshProfile(), fetchMe()]);
};

const deleteAvatar = async () => {
  deletePending.value = true;
  try {
    await fetchClient('/profile/delete-avatar', {
      method: 'DELETE',
    });
    await refreshProfilePage();
  } catch (error) {
    console.error(error);
  } finally {
    deletePending.value = false;
  }
};

const { data: user, refresh: refreshProfile } = await useAsyncData<
  FullProfile | undefined
>('profile', async () => {
  try {
    return await fetchClient<FullProfile>('/profile/info');
  } catch (error) {
    console.error(error);
  }
});
</script>
