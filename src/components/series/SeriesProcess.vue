<template>
  <section
    v-if="hasContent"
    class="series-process"
    :class="{ 'series-process--teaser': isTeaser }"
    :aria-labelledby="isTeaser ? 'series-process-teaser-title' : 'series-process-title'"
  >
    <div v-if="isTeaser" class="series-process__teaser">
      <div class="series-process__teaser-inner">
        <div class="series-process__teaser-copy">
          <p class="series-process__teaser-label">[ {{ processLabel }} ]</p>
          <h2 id="series-process-teaser-title" class="series-process__teaser-title">
            {{ processTitle }}
          </h2>
          <p class="series-process__teaser-text">{{ processText }}</p>
        </div>

        <div
          class="series-process__teaser-visual"
          :style="{ backgroundImage: `url(${process.coverImage})` }"
          role="img"
          :aria-label="processTitle"
        />
      </div>
    </div>

    <div v-else class="series-process__inner">
      <div class="series-process__copy">
        <p class="series-process__label">[ {{ processLabel }} ]</p>
        <h2 id="series-process-title" class="series-process__title">
          {{ processTitle }}
        </h2>
      </div>

      <div class="series-process__gallery-wrap">
        <div id="series-process-gallery" class="series-process__gallery">
          <figure
            v-for="(image, index) in visibleImages"
            :key="`${pageIndex}-${index}`"
            class="series-process__frame"
          >
            <button
              class="series-process__zoom"
              type="button"
              aria-label="Увеличить изображение"
              @click="openLightbox(pageIndex * pageSize + index)"
            >
              <img
                class="series-process__img"
                :src="image"
                :alt="`Процесс серии, кадр ${pageIndex * pageSize + index + 1}`"
              />
            </button>
          </figure>
        </div>

        <div v-if="pageCount > 1" class="series-process__nav">
          <p class="series-process__counter">
            {{ paddedPage }} / {{ paddedTotal }}
          </p>
          <div class="series-process__arrows">
            <button
              class="series-process__arrow"
              type="button"
              aria-label="Предыдущие кадры"
              @click="prevPage"
            >
              ←
            </button>
            <button
              class="series-process__arrow"
              type="button"
              aria-label="Следующие кадры"
              @click="nextPage"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="lightboxOpen && lightboxCurrent"
        class="series-process-lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Просмотр изображения"
        @click.self="closeLightbox"
      >
        <button
          class="series-process-lightbox__close"
          type="button"
          aria-label="Закрыть"
          @click="closeLightbox"
        >
          ×
        </button>

        <button
          class="series-process-lightbox__arrow series-process-lightbox__arrow--prev"
          type="button"
          aria-label="Предыдущее изображение"
          :disabled="process.images.length < 2"
          @click="prevLightbox"
        >
          ←
        </button>

        <div class="series-process-lightbox__stage">
          <img
            class="series-process-lightbox__img"
            :src="lightboxCurrent"
            :alt="`Процесс серии, кадр ${lightboxPaddedIndex}`"
          />
          <p v-if="process.images.length > 1" class="series-process-lightbox__counter">
            {{ lightboxPaddedIndex }} / {{ lightboxPaddedTotal }}
          </p>
        </div>

        <button
          class="series-process-lightbox__arrow series-process-lightbox__arrow--next"
          type="button"
          aria-label="Следующее изображение"
          :disabled="process.images.length < 2"
          @click="nextLightbox"
        >
          →
        </button>
      </div>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import type { SeriesProcess } from '../../data/seriesProcess'
import { useI18n } from '../../i18n'

const props = defineProps<{
  process: SeriesProcess
}>()

const { t } = useI18n()

const pageSize = 4
const pageIndex = ref(0)
const lightboxOpen = ref(false)
const lightboxIndex = ref(0)

const isTeaser = computed(
  () => (props.process.variant ?? 'gallery') === 'teaser',
)

const processLabel = computed(() => t('series.process'))
const processTitle = computed(() =>
  isTeaser.value ? t('series.processSoonTitle') : t('series.processTitle'),
)
const processText = computed(() =>
  isTeaser.value ? t('series.processSoonText') : t('series.processText'),
)

const hasContent = computed(
  () =>
    isTeaser.value
      ? Boolean(props.process.coverImage)
      : props.process.images.length > 0,
)

const pageCount = computed(() =>
  Math.max(1, Math.ceil(props.process.images.length / pageSize)),
)

const visibleImages = computed(() => {
  const start = pageIndex.value * pageSize
  return props.process.images.slice(start, start + pageSize)
})

const paddedPage = computed(() =>
  String(pageIndex.value + 1).padStart(2, '0'),
)
const paddedTotal = computed(() =>
  String(pageCount.value).padStart(2, '0'),
)

const lightboxCurrent = computed(
  () => props.process.images[lightboxIndex.value],
)
const lightboxPaddedIndex = computed(() =>
  String(lightboxIndex.value + 1).padStart(2, '0'),
)
const lightboxPaddedTotal = computed(() =>
  String(Math.max(props.process.images.length, 1)).padStart(2, '0'),
)

watch(
  () => props.process.images,
  () => {
    pageIndex.value = 0
    closeLightbox()
  },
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
  if (event.key === 'ArrowLeft') prevLightbox()
  if (event.key === 'ArrowRight') nextLightbox()
}

window.addEventListener('keydown', onKeydown)

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})

function prevPage() {
  pageIndex.value =
    (pageIndex.value - 1 + pageCount.value) % pageCount.value
}

function nextPage() {
  pageIndex.value = (pageIndex.value + 1) % pageCount.value
}

function openLightbox(index: number) {
  lightboxIndex.value = index
  lightboxOpen.value = true
}

function closeLightbox() {
  lightboxOpen.value = false
}

function prevLightbox() {
  if (props.process.images.length < 2) return
  lightboxIndex.value =
    (lightboxIndex.value - 1 + props.process.images.length) %
    props.process.images.length
}

function nextLightbox() {
  if (props.process.images.length < 2) return
  lightboxIndex.value =
    (lightboxIndex.value + 1) % props.process.images.length
}
</script>

<style scoped>
.series-process {
  padding: 48px 40px 64px;
  background: #f3f3f3;
  color: #151515;
}

.series-process--teaser {
  width: calc(100% + 40px);
  margin-inline: -20px;
  padding: 0;
  background: #fd4e85;
}

.series-process__teaser {
  width: 100%;
  overflow: hidden;
}

.series-process__teaser-inner {
  display: grid;
  grid-template-columns: minmax(260px, 0.42fr) minmax(0, 0.58fr);
  align-items: stretch;
  width: 100%;
  max-width: 1200px;
  min-height: 420px;
  margin-inline: auto;
}

.series-process__teaser-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 0;
  padding: 56px 40px;
  background: #fd4e85;
  color: #fff;
}

.series-process__teaser-label {
  margin: 0 0 28px;
  font-family: "Inter", sans-serif;
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.85);
}

.series-process__teaser-title {
  margin: 0;
  max-width: 12ch;
  font-family: "Oswald", sans-serif;
  font-size: clamp(28px, 3.4vw, 42px);
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.02em;
  text-transform: uppercase;
}

.series-process__teaser-title::after {
  content: "";
  display: block;
  width: 48px;
  height: 3px;
  margin-top: 14px;
  background: rgba(255, 255, 255, 0.9);
}

.series-process__teaser-text {
  margin: 18px 0 0;
  max-width: 32ch;
  font-family: "Inter", sans-serif;
  font-size: 15px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.92);
}

.series-process__teaser-visual {
  min-height: 100%;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  filter: blur(2px);
  transform: scale(1.04);
  transform-origin: center;
}

.series-process__inner {
  display: grid;
  grid-template-columns: minmax(280px, 0.7fr) minmax(0, 1.3fr);
  gap: 32px 28px;
  align-items: start;
  max-width: 1200px;
  margin-inline: auto;
}

.series-process__copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  padding-top: 8px;
}

.series-process__label {
  margin: 0 0 18px;
  font-family: "Inter", sans-serif;
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #888;
}

.series-process__title {
  margin: 0;
  font-family: "Oswald", sans-serif;
  font-size: clamp(24px, 2.6vw, 36px);
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  white-space: nowrap;
}

.series-process__title::after {
  content: "";
  display: block;
  width: 48px;
  height: 3px;
  margin-top: 14px;
  background: #d51d78;
}

.series-process__gallery-wrap {
  min-width: 0;
}

.series-process__gallery {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  outline: none;
}

.series-process__frame {
  margin: 0;
  min-width: 0;
  overflow: hidden;
  background: #e8e8e8;
  aspect-ratio: 3 / 4;
}

.series-process__zoom {
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: zoom-in;
}

.series-process__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.series-process__nav {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 18px;
}

.series-process__counter {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.08em;
  color: #555;
}

.series-process__arrows {
  display: flex;
  gap: 10px;
}

.series-process__arrow {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin: 0;
  padding: 0;
  border: 1px solid #2a2a2a;
  border-radius: 50%;
  background: transparent;
  color: #151515;
  font: inherit;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.series-process__arrow:hover {
  background: #151515;
  color: #f3f3f3;
}

.series-process-lightbox {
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

.series-process-lightbox__stage {
  display: grid;
  justify-items: center;
  gap: 14px;
  min-width: 0;
}

.series-process-lightbox__img {
  display: block;
  max-width: min(86vw, 1400px);
  max-height: 86vh;
  width: auto;
  height: auto;
  object-fit: contain;
}

.series-process-lightbox__counter {
  margin: 0;
  font-size: 13px;
  letter-spacing: 0.08em;
  color: #c8c8c8;
}

.series-process-lightbox__arrow {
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

.series-process-lightbox__arrow:hover:not(:disabled) {
  border-color: #fff;
}

.series-process-lightbox__arrow:disabled {
  opacity: 0.35;
  cursor: default;
}

.series-process-lightbox__close {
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

@media (max-width: 900px) {
  .series-process {
    padding: 36px 20px 48px;
  }

  .series-process--teaser {
    width: calc(100% + 24px);
    margin-inline: -12px;
    padding: 0;
  }

  .series-process__teaser-inner {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .series-process__teaser-copy {
    padding: 40px 20px;
  }

  .series-process__teaser-title {
    max-width: none;
  }

  .series-process__teaser-text {
    max-width: none;
  }

  .series-process__teaser-visual {
    min-height: 280px;
  }

  .series-process__inner {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .series-process__copy {
    max-width: none;
  }

  .series-process__title {
    white-space: normal;
  }

  .series-process__gallery {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .series-process__nav {
    justify-content: flex-start;
  }
}
</style>
