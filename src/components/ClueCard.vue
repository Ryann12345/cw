<template>
  <div class="clue-card card" :class="{ 'is-invalid': !clue.isValid, 'is-excluded': clue.isExcluded }">
    <div class="card-header">
      <div class="header-left">
        <div class="location-badge">
          <MapPin class="location-icon" />
          <span>{{ clue.location }}</span>
        </div>
      </div>
      <div class="header-right">
        <span v-if="clue.matchScore !== null" :class="['match-score', matchScoreClass]">
          <Target class="score-icon" />
          {{ clue.matchScore }}%
        </span>
        <span v-if="!clue.isValid" class="badge badge-error">无效</span>
        <span v-else-if="clue.isExcluded" class="badge badge-secondary">已排除</span>
      </div>
    </div>

    <div class="card-body">
      <div class="time-row">
        <Clock class="time-icon" />
        <span class="time-text">{{ formatTime(clue.time) }}</span>
      </div>

      <p class="description">{{ clue.description }}</p>

      <div v-if="clue.features && clue.features.length > 0" class="feature-tags">
        <span
          v-for="(feature, index) in clue.features"
          :key="index"
          class="tag"
        >
          {{ feature }}
        </span>
      </div>

      <div v-if="clue.photo" class="photo-preview-small" @click="showPhotoModal = true">
        <img :src="clue.photo" alt="线索照片" />
        <div class="photo-overlay">
          <Image class="overlay-icon" />
          <span>查看大图</span>
        </div>
      </div>
    </div>

    <div class="card-footer">
      <div class="reporter-info">
        <User class="reporter-icon" />
        <div class="reporter-details">
          <span class="reporter-name">{{ clue.reporterName || '匿名用户' }}</span>
          <span v-if="clue.reporterContact" class="reporter-contact">
            {{ clue.reporterContact }}
          </span>
        </div>
      </div>

      <div class="card-actions" v-if="showActions">
        <button
          v-if="clue.isValid && !clue.isExcluded"
          class="btn btn-sm btn-secondary"
          @click="$emit('exclude', clue)"
        >
          <XCircle class="btn-icon" />
          排除
        </button>
        <button
          v-if="!clue.isValid || clue.isExcluded"
          class="btn btn-sm btn-outline"
          @click="$emit('restore', clue)"
        >
          <RotateCcw class="btn-icon" />
          恢复
        </button>
        <button
          class="btn btn-sm btn-primary"
          @click="$emit('contact', clue)"
        >
          <Phone class="btn-icon" />
          联系
        </button>
      </div>
    </div>

    <Teleport to="body">
      <div v-if="showPhotoModal" class="photo-modal-overlay" @click.self="showPhotoModal = false">
        <div class="photo-modal-content">
          <button class="photo-close-btn" @click="showPhotoModal = false">
            <X />
          </button>
          <img :src="clue.photo" alt="线索大图" class="modal-photo" />
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import {
  MapPin,
  Clock,
  Target,
  User,
  Image,
  X,
  XCircle,
  RotateCcw,
  Phone
} from 'lucide-vue-next'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'

dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

const props = defineProps({
  clue: {
    type: Object,
    required: true
  },
  showActions: {
    type: Boolean,
    default: true
  }
})

defineEmits(['exclude', 'restore', 'contact'])

const showPhotoModal = ref(false)

const matchScoreClass = computed(() => {
  const score = props.clue.matchScore || 0
  if (score >= 80) return 'high'
  if (score >= 50) return 'medium'
  return 'low'
})

function formatTime(time) {
  return dayjs(time).fromNow()
}
</script>

<style scoped>
.clue-card {
  display: flex;
  flex-direction: column;
  transition: all var(--transition-normal);
}

.clue-card.is-invalid,
.clue-card.is-excluded {
  opacity: 0.6;
}

.clue-card.is-invalid .card-header,
.clue-card.is-excluded .card-header {
  background: var(--bg-tertiary);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.875rem 1rem;
  border-bottom: 1px solid var(--bg-tertiary);
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.02) 0%, rgba(244, 114, 182, 0.02) 100%);
}

.header-left {
  flex: 1;
  min-width: 0;
}

.location-badge {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-primary);
}

.location-icon {
  width: 1rem;
  height: 1rem;
  color: var(--primary-color);
  flex-shrink: 0;
}

.location-badge span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.match-score {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.625rem;
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 600;
}

.match-score.high {
  background: rgba(16, 185, 129, 0.1);
  color: var(--success-color);
}

.match-score.medium {
  background: rgba(245, 158, 11, 0.1);
  color: var(--warning-color);
}

.match-score.low {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.score-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.card-body {
  padding: 1rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.time-row {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  color: var(--text-light);
  margin-bottom: 0.5rem;
}

.time-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.description {
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--text-secondary);
  margin: 0 0 0.75rem 0;
}

.feature-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-bottom: 0.75rem;
}

.photo-preview-small {
  position: relative;
  width: 100%;
  max-height: 150px;
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
}

.photo-preview-small img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-normal);
}

.photo-preview-small:hover img {
  transform: scale(1.05);
}

.photo-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  opacity: 0;
  transition: opacity var(--transition-fast);
  color: white;
  font-size: 0.875rem;
}

.photo-preview-small:hover .photo-overlay {
  opacity: 1;
}

.overlay-icon {
  width: 1.5rem;
  height: 1.5rem;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.875rem 1rem;
  border-top: 1px solid var(--bg-tertiary);
  background: var(--bg-secondary);
}

.reporter-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.reporter-icon {
  width: 1.75rem;
  height: 1.75rem;
  padding: 0.375rem;
  background: rgba(236, 72, 153, 0.1);
  color: var(--primary-color);
  border-radius: var(--radius-full);
  flex-shrink: 0;
}

.reporter-details {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.reporter-name {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.reporter-contact {
  font-size: 0.75rem;
  color: var(--text-light);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.btn-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.photo-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 2rem;
}

.photo-modal-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
}

.photo-close-btn {
  position: absolute;
  top: -3rem;
  right: 0;
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border-radius: var(--radius-md);
  transition: background var(--transition-fast);
}

.photo-close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.modal-photo {
  max-width: 100%;
  max-height: 80vh;
  border-radius: var(--radius-lg);
  object-fit: contain;
}

@media (max-width: 640px) {
  .card-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .card-actions {
    justify-content: flex-end;
  }
}
</style>
