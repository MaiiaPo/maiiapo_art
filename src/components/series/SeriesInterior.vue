<template>
  <section
    v-if="hasContent"
    class="series-interior"
    aria-labelledby="series-interior-title"
  >
    <div class="series-interior__inner">
      <div class="series-interior__main">
        <div class="series-interior__copy">
          <div class="series-interior__copy-top">
            <p class="series-interior__label">[ {{ t('series.interiorLabel') }} ]</p>
            <h2 id="series-interior-title" class="series-interior__title">
              {{ t('series.interiorHeading') }}
            </h2>
            <p class="series-interior__text">
              {{ t('series.interiorText') }}
            </p>
          </div>

          <div v-if="visibleImages.length" class="series-interior__progress">
            <p class="series-interior__counter">
              {{ paddedIndex }} / {{ paddedTotal }}
            </p>
            <div
              class="series-interior__bar"
              role="progressbar"
              :aria-valuenow="activeIndex + 1"
              :aria-valuemin="1"
              :aria-valuemax="visibleImages.length"
            >
              <span
                class="series-interior__bar-fill"
                :style="{ width: progressPercent }"
              />
            </div>
          </div>
        </div>

        <div class="series-interior__stage">
          <button
            v-if="current"
            class="series-interior__zoom"
            type="button"
            aria-label="Увеличить изображение"
            @click="lightboxOpen = true"
          >
            <img
              class="series-interior__img"
              :src="current"
              :alt="imageAlt"
            />
          </button>
          <div v-if="visibleImages.length" class="series-interior__controls">
            <button
              class="series-interior__arrow"
              type="button"
              :aria-label="t('series.interiorPrev')"
              :disabled="visibleImages.length < 2"
              @click="prev"
            >
              ←
            </button>
            <button
              class="series-interior__arrow"
              type="button"
              :aria-label="t('series.interiorNext')"
              :disabled="visibleImages.length < 2"
              @click="next"
            >
              →
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="selectableWorks.length"
        class="series-interior__picker"
        :class="{
          'series-interior__picker--single':
            !showSeriesTab && selectableWorks.length <= 1,
        }"
        :style="{ '--picker-columns': pickerColumns }"
        role="tablist"
        :aria-label="t('series.interiorPickWork')"
      >
        <button
          v-if="showSeriesTab"
          class="series-interior__picker-label"
          type="button"
          role="tab"
          :aria-selected="selectedWorkId === null"
          :class="{ 'is-active': selectedWorkId === null }"
          @click="selectWork(null)"
        >
          {{ t('series.interiorSeriesWorks') }}
          <span class="series-interior__picker-rule" aria-hidden="true" />
        </button>

        <button
          v-for="work in selectableWorks"
          :key="work.id"
          class="series-interior__picker-item"
          type="button"
          role="tab"
          :aria-selected="selectedWorkId === work.id"
          :class="{ 'is-active': selectedWorkId === work.id }"
          @click="selectWork(work.id)"
        >
          <span class="series-interior__picker-index">{{ work.index }}</span>
          <span class="series-interior__picker-copy">
            <span class="series-interior__picker-title">
              {{ workLabel(work) }}
              <span class="series-interior__picker-arrow" aria-hidden="true">→</span>
            </span>
            <span v-if="workSub(work)" class="series-interior__picker-title-en">
              {{ workSub(work) }}
            </span>
          </span>
        </button>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="lightboxOpen && current"
        class="series-interior-lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Просмотр изображения"
        @click.self="closeLightbox"
      >
        <button
          class="series-interior-lightbox__close"
          type="button"
          aria-label="Закрыть"
          @click="closeLightbox"
        >
          ×
        </button>

        <button
          class="series-interior-lightbox__arrow series-interior-lightbox__arrow--prev"
          type="button"
          :aria-label="t('series.interiorPrev')"
          :disabled="visibleImages.length < 2"
          @click="prev"
        >
          ←
        </button>

        <div class="series-interior-lightbox__stage">
          <img
            class="series-interior-lightbox__img"
            :src="current"
            :alt="imageAlt"
          />
          <p v-if="visibleImages.length > 1" class="series-interior-lightbox__counter">
            {{ paddedIndex }} / {{ paddedTotal }}
          </p>
        </div>

        <button
          class="series-interior-lightbox__arrow series-interior-lightbox__arrow--next"
          type="button"
          :aria-label="t('series.interiorNext')"
          :disabled="visibleImages.length < 2"
          @click="next"
        >
          →
        </button>
      </div>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import type { Series } from '../../data/series'
import { useI18n } from '../../i18n'

const props = defineProps<{
  series: Series
}>()

const { t, isEn } = useI18n()

function workLabel(work: { title: string; titleRu?: string }) {
  return isEn.value ? work.title : (work.titleRu ?? work.title)
}

function workSub(work: { title: string; titleRu?: string }) {
  if (isEn.value) return ''
  return work.titleRu && work.titleRu !== work.title ? work.title : ''
}

const selectedWorkId = ref<string | null>(null)
const activeIndex = ref(0)
const lightboxOpen = ref(false)

const selectableWorks = computed(() =>
  props.series.works.filter((work) => (work.interiorImages?.length ?? 0) > 0),
)

const showSeriesTab = computed(() =>
  props.series.interiorImages.some(Boolean),
)

const pickerColumns = computed(() => {
  const count = selectableWorks.value.length + (showSeriesTab.value ? 1 : 0)
  return Math.max(count, 1)
})

const visibleImages = computed(() => {
  if (selectedWorkId.value) {
    const work = props.series.works.find((item) => item.id === selectedWorkId.value)
    return (work?.interiorImages ?? []).filter(Boolean)
  }

  return props.series.interiorImages.filter(Boolean)
})

const hasContent = computed(
  () =>
    props.series.interiorImages.some(Boolean) || selectableWorks.value.length > 0,
)

const current = computed(() => visibleImages.value[activeIndex.value])
const paddedIndex = computed(() =>
  String(activeIndex.value + 1).padStart(2, '0'),
)
const paddedTotal = computed(() =>
  String(Math.max(visibleImages.value.length, 1)).padStart(2, '0'),
)
const progressPercent = computed(() => {
  const total = visibleImages.value.length
  if (total <= 0) return '0%'
  return `${((activeIndex.value + 1) / total) * 100}%`
})

const imageAlt = computed(() => {
  if (selectedWorkId.value) {
    const work = props.series.works.find((item) => item.id === selectedWorkId.value)
    return work
      ? t('series.interiorInFrame', {
          title: workLabel(work),
          index: paddedIndex.value,
        })
      : t('series.interiorInFrame', {
          title: t('series.interiorLabel'),
          index: paddedIndex.value,
        })
  }

  return t('series.interiorInFrame', {
    title: props.series.title,
    index: paddedIndex.value,
  })
})

function ensureSelection() {
  if (!showSeriesTab.value && selectableWorks.value.length > 0) {
    selectedWorkId.value = selectableWorks.value[0].id
    return
  }

  selectedWorkId.value = null
}

watch(visibleImages, () => {
  activeIndex.value = 0
  closeLightbox()
})

watch(
  () => props.series.id,
  () => {
    activeIndex.value = 0
    closeLightbox()
    ensureSelection()
  },
  { immediate: true },
)

watch(lightboxOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

function onKeydown(event: KeyboardEvent) {
  if (!lightboxOpen.value) return
  if (event.key === 'Escape') {
    closeLightbox()
    return
  }
  if (event.key === 'ArrowLeft') prev()
  if (event.key === 'ArrowRight') next()
}

window.addEventListener('keydown', onKeydown)

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})

function selectWork(id: string | null) {
  selectedWorkId.value = id
}

function closeLightbox() {
  lightboxOpen.value = false
}

function prev() {
  if (visibleImages.value.length < 2) return
  activeIndex.value =
    (activeIndex.value - 1 + visibleImages.value.length) %
    visibleImages.value.length
}

function next() {
  if (visibleImages.value.length < 2) return
  activeIndex.value = (activeIndex.value + 1) % visibleImages.value.length
}
</script>

<style scoped>
.series-interior {
  padding: 56px 40px;
  background: #111;
  color: #f5f5f5;
}

.series-interior__inner {
  display: grid;
  width: 100%;
  max-width: 1200px;
  margin-inline: auto;
}

.series-interior__main {
  display: grid;
  grid-template-columns: minmax(240px, 0.85fr) minmax(0, 1.35fr);
  gap: 40px 48px;
  height: 420px;
  align-items: stretch;
}

.series-interior__copy {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 40px;
  padding: 8px 0 0;
  background: transparent;
}

.series-interior__label {
  margin: 0 0 22px;
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #999;
}

.series-interior__title {
  margin: 0 0 14px;
  max-width: 10ch;
  font-family: "Oswald", sans-serif;
  font-size: clamp(28px, 3.2vw, 40px);
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.02em;
  text-transform: uppercase;
}

.series-interior__title::after {
  content: "";
  display: block;
  width: 48px;
  height: 3px;
  margin-top: 14px;
  background: #d51d78;
}

.series-interior__text {
  margin: 0 0 36px;
  max-width: 32ch;
  font-size: 15px;
  line-height: 1.55;
  color: #b0b0b0;
}

.series-interior__controls {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  pointer-events: none;
}

.series-interior__arrow {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: 0;
  padding: 0;
  border: 1px solid #f5f5f5;
  border-radius: 50%;
  background: rgb(17 17 17 / 72%);
  color: #f5f5f5;
  font: inherit;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  pointer-events: auto;
  transition: background 0.2s ease, color 0.2s ease;
}

.series-interior__arrow:hover:not(:disabled) {
  background: #f5f5f5;
  color: #111;
}

.series-interior__arrow:disabled {
  opacity: 0.35;
  cursor: default;
}

.series-interior__progress {
  display: grid;
  gap: 10px;
}

.series-interior__counter {
  margin: 0;
  font-size: 13px;
  letter-spacing: 0.08em;
  color: #c8c8c8;
}

.series-interior__bar {
  position: relative;
  width: 100%;
  max-width: 220px;
  height: 1px;
  background: #3a3a3a;
}

.series-interior__bar-fill {
  position: absolute;
  inset: 0 auto 0 0;
  height: 2px;
  margin-top: -0.5px;
  background: #f5f5f5;
  transition: width 0.25s ease;
}

.series-interior__stage {
  position: relative;
  min-width: 0;
  height: 100%;
  overflow: hidden;
  background: #111;
}

.series-interior__zoom {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: zoom-in;
}

.series-interior__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
}

.series-interior-lightbox {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 24px 16px;
  background: rgba(10, 10, 10, 0.88);
  box-sizing: border-box;
}

.series-interior-lightbox__stage {
  display: grid;
  justify-items: center;
  gap: 14px;
  min-width: 0;
}

.series-interior-lightbox__img {
  display: block;
  max-width: min(86vw, 1400px);
  max-height: 86vh;
  width: auto;
  height: auto;
  object-fit: contain;
}

.series-interior-lightbox__counter {
  margin: 0;
  font-size: 13px;
  letter-spacing: 0.08em;
  color: #c8c8c8;
}

.series-interior-lightbox__arrow {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin: 0;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(17, 17, 17, 0.55);
  color: #fff;
  font: inherit;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
}

.series-interior-lightbox__arrow:hover:not(:disabled) {
  border-color: #fff;
}

.series-interior-lightbox__arrow:disabled {
  opacity: 0.35;
  cursor: default;
}

.series-interior-lightbox__close {
  position: absolute;
  top: 16px;
  right: 20px;
  z-index: 1;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: #fff;
  font: inherit;
  font-size: 36px;
  line-height: 1;
  cursor: pointer;
}

.series-interior__picker {
  display: grid;
  grid-template-columns: repeat(var(--picker-columns, 4), minmax(0, 1fr));
  border-top: 1px solid #2e2e2e;
  background: #111;
}

.series-interior__picker--single {
  grid-template-columns: minmax(0, 1fr);
  max-width: 280px;
}

.series-interior__picker-label,
.series-interior__picker-item {
  display: grid;
  align-content: center;
  gap: 6px;
  min-height: 88px;
  margin: 0;
  padding: 22px 24px;
  border: 0;
  border-right: 1px solid #2e2e2e;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease;
}

.series-interior__picker-label:last-child,
.series-interior__picker-item:last-child {
  border-right: 0;
}

.series-interior__picker-label:hover,
.series-interior__picker-item:hover,
.series-interior__picker-label.is-active,
.series-interior__picker-item.is-active {
  background: #1c1c1c;
}

.series-interior__picker-label {
  font-family: "Oswald", sans-serif;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.series-interior__picker-rule {
  display: block;
  width: 36px;
  height: 1px;
  background: #666;
}

.series-interior__picker-item {
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: 14px;
  align-items: center;
}

.series-interior__picker-index {
  grid-row: 1 / -1;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: #999;
}

.series-interior__picker-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.series-interior__picker-title {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: "Oswald", sans-serif;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.series-interior__picker-title-en {
  font-family: "Inter", sans-serif;
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.08em;
  line-height: 1.2;
  text-transform: uppercase;
  color: #8a8a8a;
}

.series-interior__picker-arrow {
  font-size: 13px;
  font-weight: 400;
}

@media (max-width: 900px) {
  .series-interior {
    padding: 40px 20px;
  }

  .series-interior__main {
    grid-template-columns: 1fr;
    height: auto;
  }

  .series-interior__copy {
    gap: 28px;
    padding: 0;
  }

  .series-interior__title {
    max-width: none;
  }

  .series-interior__text {
    max-width: none;
    margin-bottom: 28px;
  }

  .series-interior__stage {
    height: 280px;
  }

  .series-interior__picker {
    grid-template-columns: 1fr 1fr;
  }

  .series-interior__picker-label {
    grid-column: 1 / -1;
    border-right: 0;
    border-bottom: 1px solid #2e2e2e;
  }

  .series-interior__picker-item:nth-child(2n) {
    border-right: 0;
  }

  .series-interior__picker-item:nth-child(n + 3) {
    border-top: 1px solid #2e2e2e;
  }
}
</style>
