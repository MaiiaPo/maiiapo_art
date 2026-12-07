<template>
  <section class="series-list">
    <div class="series-list__inner">
      <header class="series-list__header">
        <div class="series-list__heading">
          <p class="series-list__label">[ {{ t('series.labelBracket') }} ]</p>
          <h1 class="series-list__title">{{ t('series.title') }}</h1>
        </div>

        <p class="series-list__slogan">
          <span v-for="(line, index) in tList('series.slogan')" :key="index">
            {{ line }}
          </span>
        </p>
      </header>

      <ul class="series-list__items">
        <li
          v-for="(item, index) in seriesList"
          :key="item.id"
          class="series-list__item"
        >
          <div class="series-list__row">
            <RouterLink class="series-list__copy" :to="seriesPath(item.id)">
              <div class="series-list__titles">
                <span class="series-list__index">{{ padIndex(index) }} —</span>
                <h2 class="series-list__name-ru">
                  {{ isEn ? item.title : item.titleRu }}
                </h2>
                <p v-if="!isEn" class="series-list__name-en">{{ item.title }}</p>
              </div>
              <p class="series-list__desc">
                {{ getSeriesDescription(item, locale) }}
              </p>
              <span class="series-list__cta">
                {{ t('series.viewSeries') }}
                <span class="series-list__cta-arrow" aria-hidden="true">→</span>
              </span>
            </RouterLink>

            <div class="series-list__gallery">
              <ul class="series-list__thumbs">
                <li
                  v-for="work in previewWorks(item)"
                  :key="`${item.id}-${work.id}`"
                  class="series-list__thumb-wrap"
                >
                  <img
                    v-if="work.image"
                    class="series-list__thumb"
                    :src="work.image"
                    :alt="work.title"
                  />
                  <div v-else class="series-list__thumb series-list__thumb--empty" />
                </li>
              </ul>

              <div
                v-if="canPreviewScroll(item)"
                class="series-list__thumbs-nav"
              >
                <button
                  class="series-list__thumbs-arrow"
                  type="button"
                  aria-label="Предыдущие работы"
                  @click="shiftPreview(item, -1)"
                >
                  ←
                </button>
                <button
                  class="series-list__thumbs-arrow"
                  type="button"
                  aria-label="Следующие работы"
                  @click="shiftPreview(item, 1)"
                >
                  →
                </button>
              </div>
            </div>

            <RouterLink class="series-list__aside" :to="seriesPath(item.id)">
              <dl class="series-list__meta">
                <div class="series-list__meta-row">
                  <dt>{{ t('series.years') }}</dt>
                  <dd>{{ formatSeriesYears(item) }}</dd>
                </div>
                <div class="series-list__meta-row">
                  <dt>{{ t('series.medium') }}</dt>
                  <dd>{{ localizeMedium(getSeriesMedium(item), locale) }}</dd>
                </div>
                <div class="series-list__meta-row">
                  <dt>{{ t('series.worksCount') }}</dt>
                  <dd>{{ formatWorksCountLocalized(item.works.length, locale) }}</dd>
                </div>
                <div class="series-list__meta-row">
                  <dt>{{ t('series.status') }}</dt>
                  <dd>
                    {{
                      item.status === 'ready'
                        ? t('series.statusReady')
                        : t('series.statusInProgress')
                    }}
                  </dd>
                </div>
              </dl>
            </RouterLink>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { RouterLink } from 'vue-router'
import {
  formatSeriesYears,
  getSeriesMedium,
  seriesList,
  seriesPath,
  type Series,
  type SeriesWork,
} from '../data/series'
import {
  formatWorksCountLocalized,
  localizeMedium,
  useI18n,
} from '../i18n'
import { getSeriesDescription } from '../i18n/content'

const { t, tList, isEn, locale } = useI18n()

const previewPageSize = 3
const previewOffsetById = reactive<Record<string, number>>({})

function padIndex(index: number): string {
  return String(index + 1).padStart(2, '0')
}

function previewSource(series: Series): SeriesWork[] {
  return series.works
}

function previewWorks(series: Series): SeriesWork[] {
  const source = previewSource(series)
  const offset = previewOffsetById[series.id] ?? 0
  return source.slice(offset, offset + previewPageSize)
}

function canPreviewScroll(series: Series): boolean {
  return previewSource(series).length > previewPageSize
}

function shiftPreview(series: Series, delta: number) {
  const total = previewSource(series).length
  if (total <= previewPageSize) return

  const maxOffset = total - previewPageSize
  const current = previewOffsetById[series.id] ?? 0
  let next = current + delta
  if (next < 0) next = maxOffset
  if (next > maxOffset) next = 0
  previewOffsetById[series.id] = next
}
</script>

<style scoped>
.series-list {
  padding: 48px 40px 72px;
  background: #f3f3f3;
  color: #151515;
}

.series-list__inner {
  max-width: 1200px;
  margin-inline: auto;
}

.series-list__header {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px 48px;
  align-items: start;
  padding-bottom: 28px;
  border-bottom: 1px solid #d8d8d8;
}

.series-list__label {
  margin: 0 0 14px;
  font-family: "Inter", sans-serif;
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #888;
}

.series-list__title {
  margin: 0;
  font-family: "Oswald", sans-serif;
  font-size: clamp(40px, 7vw, 72px);
  font-weight: 600;
  line-height: 0.95;
  letter-spacing: -0.03em;
  text-transform: uppercase;
}

.series-list__slogan {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  margin: 10px 0 0;
  padding-left: 20px;
  border-left: 1px solid #cfcfcf;
  font-family: "Inter", sans-serif;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  line-height: 1.35;
  text-transform: uppercase;
  color: #6a6a6a;
}

.series-list__items {
  margin: 0;
  padding: 0;
  list-style: none;
}

.series-list__item {
  border-bottom: 1px solid #d8d8d8;
}

.series-list__row {
  display: grid;
  grid-template-columns:
    minmax(220px, 1.05fr)
    minmax(240px, 1.15fr)
    minmax(140px, 0.45fr);
  gap: 28px 32px;
  align-items: stretch;
  padding: 36px 0;
  color: inherit;
}

.series-list__copy:hover .series-list__cta {
  opacity: 0.7;
}

.series-list__copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  color: inherit;
  text-decoration: none;
}

.series-list__titles {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: 0.35em;
  row-gap: 6px;
  align-items: baseline;
  margin: 0 0 14px;
}

.series-list__index {
  grid-column: 1;
  grid-row: 1;
  color: #9a9a9a;
  font-family: "Oswald", sans-serif;
  font-size: clamp(22px, 2.4vw, 32px);
  font-weight: 500;
  line-height: 1.05;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.series-list__name-ru {
  grid-column: 2;
  grid-row: 1;
  margin: 0;
  font-family: "Oswald", sans-serif;
  font-size: clamp(22px, 2.4vw, 32px);
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.02em;
  text-transform: uppercase;
}

.series-list__name-en {
  grid-column: 2;
  grid-row: 2;
  margin: 0;
  font-family: "Inter", sans-serif;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0.1em;
  line-height: 1.3;
  text-transform: uppercase;
  color: #8a8a8a;
}

.series-list__desc {
  margin: 0;
  max-width: 42ch;
  font-size: 14px;
  line-height: 1.5;
  color: #555;
}

.series-list__cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 22px;
  padding-bottom: 2px;
  border-bottom: 1px solid #151515;
  font-family: "Inter", sans-serif;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transition: opacity 0.2s ease;
}

.series-list__cta-arrow {
  color: #d51d78;
  font-size: 14px;
  line-height: 1;
}

.series-list__gallery {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  align-self: start;
}

.series-list__thumbs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.series-list__thumbs-nav {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.series-list__thumbs-arrow {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  margin: 0;
  padding: 0;
  border: 1px solid #2a2a2a;
  border-radius: 50%;
  background: transparent;
  color: #151515;
  font: inherit;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.series-list__thumbs-arrow:hover {
  background: #151515;
  color: #f3f3f3;
}

.series-list__thumb-wrap {
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 1;
  padding: 12px;
  box-sizing: border-box;
  overflow: hidden;
  background: #e8e8e8;
}

.series-list__thumb {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
}

.series-list__thumb--empty {
  width: 100%;
  height: 100%;
  background: linear-gradient(160deg, #dcdcdc 0%, #c4c4c4 55%, #b0b0b0 100%);
}

.series-list__aside {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-height: 100%;
  color: inherit;
  text-decoration: none;
}

.series-list__meta {
  display: grid;
  gap: 16px;
  margin: 0;
}

.series-list__meta-row {
  margin: 0;
}

.series-list__meta-row dt {
  margin: 0 0 4px;
  font-family: "Inter", sans-serif;
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #9a9a9a;
}

.series-list__meta-row dd {
  margin: 0;
  font-size: 13px;
  line-height: 1.35;
  color: #151515;
}

@media (max-width: 1000px) {
  .series-list__row {
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }

  .series-list__gallery {
    grid-column: 1 / -1;
  }

  .series-list__aside {
    grid-column: 1 / -1;
  }

  .series-list__meta {
    grid-template-columns: repeat(4, auto);
    gap: 16px 28px;
  }
}

@media (max-width: 700px) {
  .series-list {
    padding: 36px 20px 56px;
  }

  .series-list__header {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .series-list__slogan {
    padding-left: 0;
    border-left: 0;
    padding-top: 16px;
    border-top: 1px solid #cfcfcf;
  }

  .series-list__row {
    grid-template-columns: 1fr;
    padding: 28px 0;
  }

  .series-list__gallery {
    max-width: 320px;
  }

  .series-list__aside {
    flex-direction: column;
    align-items: flex-start;
  }

  .series-list__meta {
    grid-template-columns: 1fr;
  }
}
</style>
