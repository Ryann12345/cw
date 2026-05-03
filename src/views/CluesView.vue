<template>
  <div class="clues-view">
    <section class="page-header">
      <div class="header-content">
        <div class="header-text">
          <h1 class="page-title">
            <MapPin class="title-icon" />
            目击线索
          </h1>
          <p class="page-subtitle">
            社区居民提供的目击线索，每一条都可能帮助毛孩子回家
          </p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" @click="openClueModal = true">
            <Plus class="btn-icon" />
            提供线索
          </button>
        </div>
      </div>
    </section>

    <section class="search-section">
      <div class="search-container">
        <div class="search-box">
          <Search class="search-icon" />
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="搜索地点、描述或特征..."
            class="search-input"
          />
        </div>
        <div class="filter-bar">
          <div class="filter-group">
            <span class="filter-label">状态：</span>
            <div class="filter-buttons">
              <button
                :class="['filter-btn', { active: filterValid === 'all' }]"
                @click="setFilterValid('all')"
              >
                全部
              </button>
              <button
                :class="['filter-btn', { active: filterValid === 'valid' }]"
                @click="setFilterValid('valid')"
              >
                <CheckCircle class="btn-small-icon" />
                有效
              </button>
              <button
                :class="['filter-btn', { active: filterValid === 'invalid' }]"
                @click="setFilterValid('invalid')"
              >
                <XCircle class="btn-small-icon" />
                无效
              </button>
              <button
                :class="['filter-btn', { active: filterValid === 'excluded' }]"
                @click="setFilterValid('excluded')"
              >
                <Ban class="btn-small-icon" />
                已排除
              </button>
            </div>
          </div>
          <div class="filter-group">
            <span class="filter-label">排序：</span>
            <select v-model="sortBy" class="sort-select">
              <option value="latest">最新时间</option>
              <option value="matchScore">匹配度</option>
            </select>
          </div>
        </div>
      </div>
    </section>

    <section class="stats-section" v-if="unassociatedClues.length > 0">
      <div class="stats-card">
        <div class="stats-info">
          <AlertTriangle class="stats-icon" />
          <div class="stats-text">
            <h3 class="stats-title">有待自动匹配的线索</h3>
            <p class="stats-desc">
              有 {{ unassociatedClues.length }} 条线索尚未关联到具体宠物
            </p>
          </div>
        </div>
        <button class="btn btn-outline btn-sm" @click="handleAutoMatch">
          <Sparkles class="btn-icon" />
          自动匹配
        </button>
      </div>
    </section>

    <section class="clues-list">
      <div class="list-header">
        <span class="list-count">共 {{ filteredClues.length }} 条线索</span>
      </div>

      <div v-if="filteredClues.length > 0" class="clues-grid">
        <ClueCard
          v-for="clue in filteredClues"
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
        <h3 class="empty-title">暂无符合条件的线索</h3>
        <p class="empty-desc">
          尝试调整筛选条件，或者提供新的线索帮助毛孩子回家
        </p>
        <div class="empty-actions">
          <button class="btn btn-primary" @click="openClueModal = true">
            <Plus class="btn-icon" />
            提供线索
          </button>
          <button class="btn btn-secondary" @click="resetFilters">
            <RotateCcw class="btn-icon" />
            重置筛选
          </button>
        </div>
      </div>
    </section>

    <PublishClueModal v-model:open="openClueModal" />

    <ContactModal
      v-model:open="openContactModal"
      :clue="selectedClue"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useCluesStore } from '../store/cluesStore'
import {
  MapPin,
  Plus,
  Search,
  CheckCircle,
  XCircle,
  Ban,
  AlertTriangle,
  Sparkles,
  RotateCcw
} from 'lucide-vue-next'
import ClueCard from '../components/ClueCard.vue'
import PublishClueModal from '../components/PublishClueModal.vue'
import ContactModal from '../components/ContactModal.vue'

const cluesStore = useCluesStore()

const openClueModal = ref(false)
const openContactModal = ref(false)
const selectedClue = ref(null)

const searchKeyword = ref('')
const filterValid = ref('all')
const sortBy = ref('latest')

const filteredClues = computed(() => cluesStore.filteredClues)
const unassociatedClues = computed(() => cluesStore.unassociatedClues)

watch([searchKeyword, filterValid, sortBy], () => {
  cluesStore.setSearchKeyword(searchKeyword.value)
  cluesStore.setFilterValid(filterValid.value)
  cluesStore.setSortBy(sortBy.value)
}, { immediate: true })

function setFilterValid(valid) {
  filterValid.value = valid
}

function resetFilters() {
  searchKeyword.value = ''
  filterValid.value = 'all'
  sortBy.value = 'latest'
}

function handleAutoMatch() {
  const associations = cluesStore.autoAssociateClues()
  if (associations.length > 0) {
    console.log(`自动匹配成功：${associations.length} 条线索已关联`)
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
.clues-view {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.page-header {
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.08) 0%, rgba(244, 114, 182, 0.05) 100%);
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
  color: var(--primary-color);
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

.search-section {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
  padding: 1.5rem;
}

.search-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.25rem;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  border: 2px solid transparent;
  transition: all var(--transition-fast);
}

.search-box:focus-within {
  border-color: var(--primary-color);
  background: var(--bg-primary);
}

.search-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: var(--text-light);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 1rem;
  padding: 0;
}

.search-input::placeholder {
  color: var(--text-light);
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.5rem;
  padding-top: 0.5rem;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-label {
  font-size: 0.875rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.filter-buttons {
  display: flex;
  gap: 0.375rem;
}

.filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.375rem 0.875rem;
  border-radius: var(--radius-md);
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  transition: all var(--transition-fast);
}

.filter-btn:hover {
  background: rgba(236, 72, 153, 0.05);
  color: var(--primary-color);
}

.filter-btn.active {
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
  color: white;
  box-shadow: var(--shadow-sm);
}

.btn-small-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.sort-select {
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
  min-width: 100px;
}

.stats-section {
  display: flex;
}

.stats-card {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 1rem 1.25rem;
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(245, 158, 11, 0.05) 100%);
  border: 1px solid rgba(245, 158, 11, 0.2);
  border-radius: var(--radius-lg);
}

.stats-info {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.stats-icon {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--warning-color);
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.stats-text {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stats-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.stats-desc {
  font-size: 0.8125rem;
  color: var(--text-secondary);
  margin: 0;
}

.clues-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.list-count {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.clues-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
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
  gap: 0.75rem;
}

@media (max-width: 1024px) {
  .clues-grid {
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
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

  .search-section {
    padding: 1rem;
  }

  .filter-bar {
    gap: 1rem;
  }

  .stats-card {
    flex-direction: column;
    align-items: flex-start;
  }

  .clues-grid {
    grid-template-columns: 1fr;
  }

  .empty-actions {
    flex-direction: column;
  }
}

@media (max-width: 640px) {
  .filter-group {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>
