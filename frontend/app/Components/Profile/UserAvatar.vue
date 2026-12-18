<template>
  <div
    class="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--color-line)] bg-linear-to-br from-[#3a4a35] to-[#1c221c] shadow-lg"
    :class="sizeClass"
    role="img"
    :aria-label="label"
  >
    <NuxtImg
      v-if="src"
      :src="src"
      :alt="label"
      class="h-full w-full object-cover"
    />
    <UIcon
      v-else
      name="i-lucide-user-round"
      class="text-[var(--color-accent)]/90"
      :class="iconClass"
      aria-hidden="true"
    />
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src?: string | null;
    name?: string | null;
    size?: 'sm' | 'md' | 'lg';
  }>(),
  {
    src: null,
    name: null,
    size: 'lg',
  },
);

const sizeClass = computed(() => {
  if (props.size === 'sm') return 'size-8 sm:size-9';
  if (props.size === 'md') return 'size-11';
  return 'size-32 sm:size-32';
});

const iconClass = computed(() => {
  if (props.size === 'sm') return 'size-4 sm:size-5';
  if (props.size === 'md') return 'size-5';
  return 'size-14';
});

const label = computed(() => {
  const who = props.name || 'пользователя';
  return props.src ? `Аватар ${who}` : `Аватар ${who}: фото не загружено`;
});
</script>
