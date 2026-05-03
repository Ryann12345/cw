<template>
  <router-link :to="`/pet/${pet.id}`" class="pet-card card">
    <div class="card-image">
      <div v-if="pet.photo" class="pet-photo">
        <img :src="pet.photo" :alt="pet.name" />
      </div>
      <div v-else class="pet-photo-placeholder">
        <component :is="typeIcon" class="placeholder-pet-icon" />
      </div>
      <div class="card-badges">
        <span :class="['badge', statusBadgeClass]">
          {{ statusText }}
        </span>
        <span v-if="pet.reward > 0" class="badge badge-warning">
          <Award class="badge-icon" />
          ¥{{ pet.reward }}
        </span>
      </div>
    </div>

    <div class="card-body">
      <div class="pet-header">
        <h3 class="pet-name">{{ pet.name }}</h3>
        <span class="pet-type">
          {{ pet.breed || typeText }}
        </span>
      </div>

      <div class="pet-info-list">
        <div class="info-item">
          <MapPin class="info-icon" />
          <span class="info-text">{{ pet.lostLocation }}</span>
        </div>
        <div class="info-item">
          <Clock class="info-icon" />
          <span class="info-text">{{ formatTime(pet.lostTime) }}</span>
        </div>
        <div v-if="pet.color" class="info-item">
          <Palette class="info-icon" />
          <span class="info-text">{{ pet.color }}</span>
        </div>
      </div>

      <div v-if="pet.features && pet.features.length > 0" class="pet-tags">
        <span
          v-for="(feature, index) in pet.features.slice(0, 3)"
          :key="index"
          class="tag"
        >
          {{ feature }}
        </span>
        <span v-if="pet.features.length > 3" class="tag-more">
          +{{ pet.features.length - 3 }}
        </span>
      </div>

      <div class="card-footer-info">
        <div class="contact-info">
          <Phone class="contact-icon" />
          <span>{{ pet.contactName }}</span>
        </div>
        <div class="clue-count">
          <Search class="clue-icon" />
          <span>{{ relatedCluesCount }} 条线索</span>
        </div>
      </div>
    </div>
  </router-link>
</template>

<script setup>
import { computed } from 'vue'
import { useCluesStore } from '../store/cluesStore'
import {
  Dog,
  Cat,
  HelpCircle,
  MapPin,
  Clock,
  Palette,
  Phone,
  Search,
  Award
} from 'lucide-vue-next'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'

dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

const props = defineProps({
  pet: {
    type: Object,
    required: true
  }
})

const cluesStore = useCluesStore()

const typeIcon = computed(() => {
  switch (props.pet.type) {
    case 'dog': return Dog
    case 'cat': return Cat
    default: return HelpCircle
  }
})

const typeText = computed(() => {
  switch (props.pet.type) {
    case 'dog': return '狗狗'
    case 'cat': return '猫咪'
    default: return '其他'
  }
})

const statusText = computed(() => {
  return props.pet.status === 'found' ? '已回家' : '寻找中'
})

const statusBadgeClass = computed(() => {
  return props.pet.status === 'found' ? 'badge-success' : 'badge-primary'
})

const relatedCluesCount = computed(() => {
  return cluesStore.getCluesByPetId(props.pet.id).length
})

function formatTime(time) {
  return dayjs(time).fromNow()
}
</script>

<style scoped>
.pet-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  text-decoration: none;
  transition: all var(--transition-normal);
}

.pet-card:hover {
  text-decoration: none;
}

.card-image {
  position: relative;
  width: 100%;
  aspect-ratio: 4/3;
  overflow: hidden;
}

.pet-photo,
.pet-photo-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pet-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pet-photo-placeholder {
  background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
}

.placeholder-pet-icon {
  width: 4rem;
  height: 4rem;
  color: var(--primary-light);
}

.card-badges {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  right: 0.75rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  pointer-events: none;
}

.badge-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.card-body {
  flex: 1;
  padding: 1rem;
  display: flex;
  flex-direction: column;
}

.pet-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.pet-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.pet-type {
  font-size: 0.75rem;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  padding: 0.125rem 0.5rem;
  border-radius: var(--radius-sm);
  white-space: nowrap;
}

.pet-info-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.info-icon {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
  margin-top: 0.0625rem;
  color: var(--primary-color);
  opacity: 0.7;
}

.info-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pet-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-bottom: 0.75rem;
}

.tag-more {
  font-size: 0.75rem;
  color: var(--text-light);
  padding: 0.25rem 0;
}

.card-footer-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 0.75rem;
  margin-top: auto;
  border-top: 1px solid var(--bg-tertiary);
}

.contact-info,
.clue-count {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.contact-icon,
.clue-icon {
  width: 0.875rem;
  height: 0.875rem;
  color: var(--primary-color);
  opacity: 0.6;
}
</style>
