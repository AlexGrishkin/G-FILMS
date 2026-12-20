<template>
  <UModal v-model:open="open" title="Фото профиля">
    <template #content>
      <div class="film-dialog flex flex-col gap-4 p-5 sm:p-7">
        <div>
          <h2 class="font-display text-xl font-semibold">Фото профиля</h2>
          <p class="mt-1 text-sm text-[var(--color-ink-soft)]">
            Выберите область — в профиле она будет круглой.
          </p>
        </div>

        <UFileUpload
          v-model="newUserAvatar"
          label="Аватар пользователя"
          description="PNG, JPG"
          accept="image/*"
          layout="list"
          position="outside"
          class="w-full gap-3"
          :ui="{
            base: 'min-h-28',
            files: 'w-full',
            file: 'relative inset-auto flex min-h-20 w-full items-center gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-deep)] p-3',
            fileLeadingAvatar: 'size-14 shrink-0 overflow-hidden rounded-lg bg-transparent [&_img]:h-full [&_img]:w-full [&_img]:object-contain',
            fileTrailingButton: 'size-8 justify-center',
          }"
        />

        <div
          v-if="previewAvatar"
          class="h-56 w-full overflow-hidden rounded-xl bg-[var(--color-paper-deep)] sm:h-72"
        >
          <Cropper
            ref="cropperRef"
            class="h-full w-full"
            :src="previewAvatar"
            :stencil-props="{ aspectRatio: 1 }"
          />
        </div>

        <p v-if="errorMessage" class="text-sm text-[var(--color-danger)]">
          {{ errorMessage }}
        </p>

        <div class="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-x"
            label="Отмена"
            class="min-h-11 justify-center"
            @click="open = false"
          />
          <UButton
            icon="i-lucide-check"
            label="Сохранить"
            class="film-action min-h-11 justify-center"
            :loading="pending"
            :disabled="pending || !newUserAvatar"
            @click="updateUserAvatar"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { Cropper } from 'vue-advanced-cropper';
import 'vue-advanced-cropper/dist/style.css';
import { fetchClient } from '~/composables/useFetchClient';

const open = defineModel<boolean>('open', { default: false });

const emit = defineEmits<{
  success: [];
}>();

const newUserAvatar = ref<File | null>(null);
const previewAvatar = ref<string | null>(null);
const pending = ref(false);
const errorMessage = ref('');
const cropperRef = ref<{
  getResult: () => { canvas?: HTMLCanvasElement };
} | null>(null);

const updateUserAvatar = async () => {
  const canvas = cropperRef.value?.getResult().canvas;
  if (!canvas || !newUserAvatar.value) return;

  pending.value = true;
  errorMessage.value = '';

  try {
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg');
    });
    if (!blob) return;

    const croppedFile = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
    const form = new FormData();
    form.append('avatar', croppedFile);

    await fetchClient('/profile/update-avatar', {
      method: 'PATCH',
      body: form,
    });

    open.value = false;
    newUserAvatar.value = null;
    emit('success');
  } catch (error: any) {
    errorMessage.value = error?.message || 'Не удалось загрузить фото';
  } finally {
    pending.value = false;
  }
};

watch(newUserAvatar, (newValue) => {
  if (newValue) {
    if (previewAvatar.value) {
      URL.revokeObjectURL(previewAvatar.value);
    }
    previewAvatar.value = URL.createObjectURL(newValue);
  } else {
    if (previewAvatar.value) {
      URL.revokeObjectURL(previewAvatar.value);
    }
    previewAvatar.value = null;
  }
});

watch(open, (isOpen) => {
  if (!isOpen) {
    newUserAvatar.value = null;
    errorMessage.value = '';
  }
});
</script>
