<template>
  <div class="pet-detail-view" v-if="pet">
    <div class="detail-header">
      <router-link to="/" class="back-link">
        <ChevronLeft class="back-icon" />
        返回列表
      </router-link>
      <div class="header-actions">
        <button
          v-if="pet.status === 'missing'"
          class="btn btn-success"
          @click="handleMarkFound"
        >
          <CheckCircle class="btn-icon" />
          已找到
        </button>
        <button class="btn btn-primary" @click="openClueModal = true">
          <Plus class="btn-icon" />
          提供线索
        </button>
      </div>
    </div>

    <div class="detail-content">
      <div class="main-info">
        <div class="info-left">
          <div class="pet-gallery">
            <div v-if="pet.photo" class="main-photo">
              <img :src="pet.photo" :alt="pet.name" />
            </div>
            <div v-else class="photo-placeholder">
              <component :is="typeIcon" class="placeholder-icon" />
              <span>暂无照片</span>
            </div>
          </div>

          <div class="status-badges">
            <span :class="['badge', statusBadgeClass]">
              {{ statusText }}
            </span>
            <span v-if="pet.reward > 0" class="badge badge-warning">
              <Award class="badge-icon" />
              悬赏 ¥{{ pet.reward }}
            </span>
          </div>
        </div>

        <div class="info-right">
          <div class="pet-name-section">
            <h1 class="pet-name">{{ pet.name }}</h1>
            <span class="pet-type-badge">
              {{ pet.breed || typeText }}
            </span>
          </div>

          <div class="info-grid">
            <div class="info-item">
              <div class="info-label">
                <MapPin class="info-icon" />
                走失地点
              </div>
              <div class="info-value">{{ pet.lostLocation }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">
                <Clock class="info-icon" />
                走失时间
              </div>
              <div class="info-value">{{ formatDateTime(pet.lostTime) }}</div>
            </div>
            <div v-if="pet.foundTime" class="info-item full-width">
              <div class="info-label">
                <CheckCircle class="info-icon" />
                找到时间
              </div>
              <div class="info-value">{{ formatDateTime(pet.foundTime) }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">
                <Palette class="info-icon" />
                毛色
              </div>
              <div class="info-value">{{ pet.color || '未知' }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">
                <User class="info-icon" />
                性别
              </div>
              <div class="info-value">{{ genderText }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">
                <Calendar class="info-icon" />
                年龄
              </div>
              <div class="info-value">{{ pet.age || '未知' }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">
                <Weight class="info-icon" />
                体重
              </div>
              <div class="info-value">{{ pet.weight || '未知' }}</div>
            </div>
          </div>

          <div v-if="pet.description" class="description-section">
            <h3 class="section-title">
              <FileText class="section-icon" />
              特征描述
            </h3>
            <p class="description-text">{{ pet.description }}</p>
          </div>

          <div v-if="pet.features && pet.features.length > 0" class="features-section">
            <h3 class="section-title">
              <Tag class="section-icon" />
              特征标签
            </h3>
            <div class="feature-tags">
              <span
                v-for="(feature, index) in pet.features"
                :key="index"
                class="tag"
              >
                {{ feature }}
              </span>
            </div>
          </div>

          <div class="contact-section">
            <h3 class="section-title">
              <Phone class="section-icon" />
              联系方式
            </h3>
            <div class="contact-cards">
              <div class="contact-card">
                <div class="contact-icon-wrapper">
                  <User class="contact-icon" />
                </div>
                <div class="contact-info">
                  <span class="contact-label">联系人</span>
                  <span class="contact-value">{{ pet.contactName }}</span>
                </div>
              </div>
              <div class="contact-card">
                <div class="contact-icon-wrapper">
                  <Phone class="contact-icon" />
                </div>
                <div class="contact-info">
                  <span class="contact-label">电话</span>
                  <span class="contact-value">{{ pet.contactPhone }}</span>
                </div>
              </div>
              <div v-if="pet.contactWechat" class="contact-card">
                <div class="contact-icon-wrapper">
                  <MessageCircle class="contact-icon" />
                </div>
                <div class="contact-info">
                  <span class="contact-label">微信</span>
                  <span class="contact-value">{{ pet.contactWechat }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section class="clues-section">
        <div class="section-header">
          <h2 class="section-title">
            <Search class="section-icon" />
            相关线索
            <span class="clue-count">({{ relatedClues.length }} 条)</span>
          </h2>
          <button class="btn btn-outline btn-sm" @click="openClueModal = true">
            <Plus class="btn-icon" />
            提供线索
          </button>
        </div>

        <div v-if="relatedClues.length > 0" class="clues-grid">
          <ClueCard
            v-for="clue in relatedClues"
            :key="clue.id"
            :clue="clue"
            @exclude="handleExcludeClue"
            @restore="handleRestoreClue"
            @contact="handleContactClue"
          />
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon-wrapper">
            <Search class="empty-icon" />
          </div>
          <h3 class="empty-title">暂无相关线索</h3>
          <p class="empty-desc">
            如果您在附近看到这只宠物，请提供线索帮助它回家
          </p>
          <div class="empty-actions">
            <button class="btn btn-primary" @click="openClueModal = true">
              <Plus class="btn-icon" />
              提供线索
            </button>
          </div>
        </div>
      </section>
    </div>

    <PublishClueModal
      v-model:open="openClueModal"
    />

    <ContactModal
      v-model:open="openContactModal"
      :clue="selectedClue"
      :pet="pet"
    />
  </div>

  <div v-else class="not-found">
    <div class="not-found-content">
      <HelpCircle class="not-found-icon" />
      <h2>宠物不存在</h2>
      <p>您访问的宠物信息不存在或已被删除</p>
      <router-link to="/" class="btn btn-primary">
        <Home class="btn-icon" />
        返回首页
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { usePetsStore } from '../store/petsStore'
import { useCluesStore } from '../store/cluesStore'
import {
  ChevronLeft,
  CheckCircle,
  Plus,
  Dog,
  Cat,
  HelpCircle,
  MapPin,
  Clock,
  Palette,
  User,
  Calendar,
  FileText,
  Tag,
  Phone,
  MessageCircle,
  Search,
  Award,
  Home
} from 'lucide-vue-next'
import dayjs from 'dayjs'
import ClueCard from '../components/ClueCard.vue'
import PublishClueModal from '../components/PublishClueModal.vue'
import ContactModal from '../components/ContactModal.vue'

const route = useRoute()
const petsStore = usePetsStore()
const cluesStore = useCluesStore()

const openClueModal = ref(false)
const openContactModal = ref(false)
const selectedClue = ref(null)

const petId = computed(() => route.params.id)
const pet = computed(() => petsStore.getPetById(petId.value))

const relatedClues = computed(() => {
  if (!pet.value) return []
  return cluesStore.getCluesByPetId(pet.value.id)
})

const typeIcon = computed(() => {
  if (!pet.value) return HelpCircle
  switch (pet.value.type) {
    case 'dog': return Dog
    case 'cat': return Cat
    default: return HelpCircle
  }
})

const typeText = computed(() => {
  if (!pet.value) return '未知'
  switch (pet.value.type) {
    case 'dog': return '狗狗'
    case 'cat': return '猫咪'
    default: return '其他'
  }
})

const genderText = computed(() => {
  if (!pet.value || !pet.value.gender) return '未知'
  return pet.value.gender === 'male' ? '公' : '母'
})

const statusText = computed(() => {
  if (!pet.value) return ''
  return pet.value.status === 'found' ? '已回家' : '寻找中'
})

const statusBadgeClass = computed(() => {
  if (!pet.value) return ''
  return pet.value.status === 'found' ? 'badge-success' : 'badge-primary'
})

function formatDateTime(date) {
  return dayjs(date).format('YYYY年MM月DD日 HH:mm')
}

function handleMarkFound() {
  if (pet.value) {
    petsStore.markAsFound(pet.value.id)
  }
}

function handleExcludeClue(clue) {
  cluesStore.markAsExcluded(clue.id)
}

function handleRestoreClue(clue) {
  cluesStore.restoreClue(clue.id)
}

function handleContactClue(clue) {
  selectedClue.value = clue
  openContactModal.value = true
}
</script>

<style scoped>
.pet-detail-view {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.875rem;
  transition: color var(--transition-fast);
}

.back-link:hover {
  color: var(--primary-color);
}

.back-icon {
  width: 1.125rem;
  height: 1.125rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.btn-icon {
  width: 1rem;
  height: 1rem;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.main-info {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 2rem;
}

.info-left {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.pet-gallery {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}

.main-photo {
  width: 100%;
  aspect-ratio: 4/3;
}

.main-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-placeholder {
  width: 100%;
  aspect-ratio: 4/3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
}

.placeholder-icon {
  width: 5rem;
  height: 5rem;
  color: var(--primary-light);
}

.photo-placeholder span {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.status-badges {
  display: flex;
  gap: 0.5rem;
}

.badge-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.info-right {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.pet-name-section {
  display: flex;
  align-items: baseline;
  gap: 1rem;
}

.pet-name {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.pet-type-badge {
  font-size: 0.875rem;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  padding: 0.375rem 0.75rem;
  border-radius: var(--radius-md);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  padding: 1.25rem;
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.info-item.full-width {
  grid-column: 1 / -1;
}

.info-label {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  color: var(--text-light);
  margin-bottom: 0.25rem;
}

.info-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.info-value {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--text-primary);
}

.description-section,
.features-section,
.contact-section {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.25rem;
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.section-icon {
  width: 1rem;
  height: 1rem;
  color: var(--primary-color);
}

.description-text {
  font-size: 0.875rem;
  line-height: 1.7;
  color: var(--text-secondary);
  margin: 0;
}

.feature-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.contact-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 0.75rem;
}

.contact-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
}

.contact-icon-wrapper {
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(236, 72, 153, 0.1);
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.contact-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: var(--primary-color);
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.contact-label {
  font-size: 0.75rem;
  color: var(--text-light);
}

.contact-value {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.clues-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.clue-count {
  font-size: 0.875rem;
  color: var(--text-secondary);
  font-weight: 400;
}

.clues-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.25rem;
}

.empty-state {
  text-align: center;
  padding: 3rem 2rem;
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
}

.empty-icon-wrapper {
  width: 5rem;
  height: 5rem;
  margin: 0 auto 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  border-radius: 50%;
}

.empty-icon {
  width: 2.5rem;
  height: 2.5rem;
  color: var(--text-light);
}

.empty-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 0.5rem 0;
}

.empty-desc {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin: 0 0 1.25rem 0;
}

.empty-actions {
  display: flex;
  justify-content: center;
}

.not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.not-found-content {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.not-found-icon {
  width: 5rem;
  height: 5rem;
  color: var(--text-light);
}

.not-found-content h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.not-found-content p {
  color: var(--text-secondary);
  margin: 0;
}

@media (max-width: 1024px) {
  .main-info {
    grid-template-columns: 1fr;
  }

  .info-left {
    max-width: 400px;
  }

  .clues-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .detail-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .header-actions {
    width: 100%;
  }

  .header-actions button {
    flex: 1;
  }

  .pet-name {
    font-size: 1.5rem;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .contact-cards {
    grid-template-columns: 1fr;
  }
}
</style>
