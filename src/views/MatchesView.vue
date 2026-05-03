<template>
  <div class="matches-view">
    <section class="page-header">
      <div class="header-content">
        <div class="header-text">
          <h1 class="page-title">
            <Sparkles class="title-icon" />
            疑似匹配
          </h1>
          <p class="page-subtitle">
            系统自动分析的疑似匹配，您可以手动关联或忽略
          </p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" @click="handleAutoMatchAll">
            <Sparkles class="btn-icon" />
            重新分析
          </button>
        </div>
      </div>
    </section>

    <section class="info-section">
      <div class="info-card">
        <Info class="info-icon" />
        <div class="info-text">
          <h3 class="info-title">匹配规则说明</h3>
          <ul class="info-list">
            <li><strong>地点匹配（30%）：</strong>对比目击地点和走失地点的关键字</li>
            <li><strong>时间匹配（25%）：</strong>根据目击时间和走失时间的接近程度评分</li>
            <li><strong>特征匹配（45%）：</strong>对比特征标签和描述中的关键字</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="matches-section">
      <div v-if="allMatches.length > 0" class="matches-list">
        <div
          v-for="(match, index) in allMatches"
          :key="`${match.clue.id}-${index}`"
          class="match-card card"
          :class="{ 'high-match': match.matchScore >= 80, 'medium-match': match.matchScore >= 50 && match.matchScore < 80 }"
        >
          <div class="match-header">
            <div class="score-badge" :class="scoreBadgeClass(match.matchScore)">
              <Target class="score-icon" />
              <span class="score-value">{{ match.matchScore }}%</span>
            </div>
            <div class="match-status" v-if="match.clue.petId">
              <span class="badge badge-success">
                <CheckCircle class="badge-icon" />
                已关联
              </span>
            </div>
          </div>

          <div class="match-content">
            <div class="match-item">
              <div class="item-label">
                <PawPrint class="item-icon" />
                走失宠物
              </div>
              <div class="pet-info">
                <div class="pet-name-row">
                  <span class="pet-name">{{ match.pet.name }}</span>
                  <span class="pet-breed">{{ match.pet.breed || typeText(match.pet.type) }}</span>
                </div>
                <div class="pet-details">
                  <span class="detail-item">
                    <MapPin class="detail-icon" />
                    {{ match.pet.lostLocation }}
                  </span>
                  <span class="detail-item">
                    <Clock class="detail-icon" />
                    {{ formatTime(match.pet.lostTime) }}
                  </span>
                </div>
                <div v-if="match.pet.features && match.pet.features.length > 0" class="pet-tags">
                  <span
                    v-for="(feature, idx) in match.pet.features"
                    :key="idx"
                    class="tag"
                  >
                    {{ feature }}
                  </span>
                </div>
              </div>
            </div>

            <div class="match-divider">
              <ArrowRight class="divider-icon" />
            </div>

            <div class="match-item">
              <div class="item-label">
                <Search class="item-icon" />
                目击线索
              </div>
              <div class="clue-info">
                <div class="clue-location">
                  <MapPin class="clue-icon" />
                  <span>{{ match.clue.location }}</span>
                </div>
                <div class="clue-time">
                  <Clock class="clue-icon" />
                  <span>{{ formatTime(match.clue.time) }}</span>
                </div>
                <p class="clue-description">{{ match.clue.description }}</p>
                <div v-if="match.clue.features && match.clue.features.length > 0" class="clue-tags">
                  <span
                    v-for="(feature, idx) in match.clue.features"
                    :key="idx"
                    class="tag"
                  >
                    {{ feature }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div v-if="match.matchedFeatures && match.matchedFeatures.length > 0" class="matched-features">
            <span class="features-label">匹配特征：</span>
            <div class="features-list">
              <span
                v-for="(feature, idx) in match.matchedFeatures"
                :key="idx"
                class="matched-tag"
              >
                <CheckCircle class="matched-icon" />
                {{ feature }}
              </span>
            </div>
          </div>

          <div class="match-actions" v-if="!match.clue.petId">
            <button
              class="btn btn-secondary btn-sm"
              @click="handleIgnoreMatch(match.clue)"
            >
              <XCircle class="btn-icon" />
              忽略
            </button>
            <button
              class="btn btn-primary btn-sm"
              @click="handleConfirmMatch(match)"
            >
              <CheckCircle class="btn-icon" />
              确认关联
            </button>
          </div>

          <div class="match-actions" v-else>
            <router-link :to="`/pet/${match.pet.id}`" class="btn btn-outline btn-sm">
              <ExternalLink class="btn-icon" />
              查看详情
            </router-link>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <div class="empty-icon-wrapper">
          <Search class="empty-icon" />
        </div>
        <h3 class="empty-title">暂无疑似匹配</h3>
        <p class="empty-desc">
          系统未发现明显的匹配线索。继续收集更多线索后可以重新分析
        </p>
        <div class="empty-actions">
          <button class="btn btn-primary" @click="openClueModal = true">
            <Plus class="btn-icon" />
            提供线索
          </button>
          <button class="btn btn-secondary" @click="handleAutoMatchAll">
            <Sparkles class="btn-icon" />
            重新分析
          </button>
        </div>
      </div>
    </section>

    <PublishClueModal v-model:open="openClueModal" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useCluesStore } from '../store/cluesStore'
import { usePetsStore } from '../store/petsStore'
import {
  Sparkles,
  Info,
  Target,
  CheckCircle,
  PawPrint,
  Search,
  MapPin,
  Clock,
  ArrowRight,
  XCircle,
  Plus,
  ExternalLink
} from 'lucide-vue-next'
import dayjs from 'dayjs'
import PublishClueModal from '../components/PublishClueModal.vue'

const cluesStore = useCluesStore()
const petsStore = usePetsStore()

const openClueModal = ref(false)

const allMatches = computed(() => {
  const matches = []
  const clues = cluesStore.clues

  clues.forEach(clue => {
    if (clue.isExcluded) return

    if (clue.petId) {
      const pet = petsStore.getPetById(clue.petId)
      if (pet) {
        matches.push({
          pet,
          clue,
          matchScore: clue.matchScore || cluesStore.calculateMatchScore(clue, pet),
          matchedFeatures: cluesStore.getMatchedFeatures(clue, pet)
        })
      }
    } else {
      const potentialMatches = cluesStore.findPotentialMatches(clue.id)
      potentialMatches.forEach(match => {
        matches.push(match)
      })
    }
  })

  matches.sort((a, b) => b.matchScore - a.matchScore)
  return matches
})

function typeText(type) {
  switch (type) {
    case 'dog': return '狗狗'
    case 'cat': return '猫咪'
    default: return '其他'
  }
}

function formatTime(time) {
  return dayjs(time).format('MM月DD日 HH:mm')
}

function scoreBadgeClass(score) {
  if (score >= 80) return 'high'
  if (score >= 50) return 'medium'
  return 'low'
}

function handleAutoMatchAll() {
  cluesStore.autoAssociateClues()
}

function handleIgnoreMatch(clue) {
  cluesStore.markAsExcluded(clue.id)
}

function handleConfirmMatch(match) {
  cluesStore.associateClue(match.clue.id, match.pet.id)
  const score = cluesStore.calculateMatchScore(match.clue, match.pet)
  cluesStore.updateClue(match.clue.id, { matchScore: score })
}
</script>

<style scoped>
.matches-view {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.page-header {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(236, 72, 153, 0.05) 100%);
  border-radius: var(--radius-xl);
  padding: 2rem;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
}

.header-text {
  flex: 1;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 0.5rem 0;
}

.title-icon {
  width: 2rem;
  height: 2rem;
  color: var(--accent-color);
}

.page-subtitle {
  font-size: 0.9375rem;
  color: var(--text-secondary);
  margin: 0;
}

.header-actions {
  flex-shrink: 0;
}

.btn-icon {
  width: 1rem;
  height: 1rem;
}

.info-section {
  display: flex;
}

.info-card {
  flex: 1;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.25rem;
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.info-icon {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--accent-color);
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.info-text {
  flex: 1;
}

.info-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 0.5rem 0;
}

.info-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  margin: 0;
  padding: 0;
}

.info-list li {
  font-size: 0.8125rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.info-list strong {
  color: var(--text-primary);
  font-weight: 500;
}

.matches-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.matches-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.match-card {
  padding: 1.25rem;
  transition: all var(--transition-normal);
}

.match-card.high-match {
  border-left: 4px solid var(--success-color);
}

.match-card.medium-match {
  border-left: 4px solid var(--warning-color);
}

.match-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}

.score-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-full);
  font-weight: 600;
  font-size: 0.875rem;
}

.score-badge.high {
  background: rgba(16, 185, 129, 0.1);
  color: var(--success-color);
}

.score-badge.medium {
  background: rgba(245, 158, 11, 0.1);
  color: var(--warning-color);
}

.score-badge.low {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.score-icon {
  width: 1.125rem;
  height: 1.125rem;
}

.score-value {
  font-size: 1rem;
}

.badge-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.match-content {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 1.5rem;
  align-items: flex-start;
}

.match-item {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
}

.item-label {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-light);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.item-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.pet-info,
.clue-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.pet-name-row {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.pet-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
}

.pet-breed {
  font-size: 0.8125rem;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  padding: 0.125rem 0.5rem;
  border-radius: var(--radius-sm);
}

.pet-details {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.detail-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.pet-tags,
.clue-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.clue-location,
.clue-time {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.clue-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.clue-description {
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--text-secondary);
  margin: 0;
}

.match-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem 0;
}

.divider-icon {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--primary-light);
}

.matched-features {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px dashed var(--border-color);
}

.features-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.features-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.matched-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.625rem;
  background: rgba(16, 185, 129, 0.1);
  color: var(--success-color);
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 500;
}

.matched-icon {
  width: 0.75rem;
  height: 0.75rem;
}

.match-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--bg-tertiary);
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
}

.empty-icon-wrapper {
  width: 6rem;
  height: 6rem;
  margin: 0 auto 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  border-radius: 50%;
}

.empty-icon {
  width: 3rem;
  height: 3rem;
  color: var(--text-light);
}

.empty-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 0.5rem 0;
}

.empty-desc {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin: 0 0 1.5rem 0;
}

.empty-actions {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
}

@media (max-width: 1024px) {
  .match-content {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .match-divider {
    transform: rotate(90deg);
    padding: 0;
  }
}

@media (max-width: 768px) {
  .page-header {
    padding: 1.5rem 1rem;
  }

  .header-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .page-title {
    font-size: 1.5rem;
  }

  .info-card {
    flex-direction: column;
  }

  .match-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .match-actions {
    flex-direction: column;
  }

  .match-actions button,
  .match-actions a {
    justify-content: center;
  }

  .empty-actions {
    flex-direction: column;
  }
}
</style>
