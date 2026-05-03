<template>
  <div class="home-view">
    <section class="hero-section">
      <div class="hero-content">
        <div class="hero-text">
          <h1 class="hero-title">
            <PawPrint class="title-icon" />
            爱心寻宠
          </h1>
          <p class="hero-subtitle">
            一个温暖的社区互助平台，帮助走失的毛孩子回家
          </p>
          <div class="hero-stats">
            <div class="stat-card">
              <span class="stat-number">{{ petsStore.missingPets.length }}</span>
              <span class="stat-label">正在寻找</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-card">
              <span class="stat-number">{{ petsStore.foundPets.length }}</span>
              <span class="stat-label">已回家</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-card">
              <span class="stat-number">{{ cluesStore.validClues.length }}</span>
              <span class="stat-label">有效线索</span>
            </div>
          </div>
          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" @click="openPublishModal = true">
              <Plus class="btn-icon" />
              发布走失信息
            </button>
            <button class="btn btn-outline btn-lg" @click="openClueModal = true">
              <Search class="btn-icon" />
              提供目击线索
            </button>
          </div>
        </div>
        <div class="hero-illustration">
          <Heart class="heart-icon heart-1" />
          <Heart class="heart-icon heart-2" />
          <Heart class="heart-icon heart-3" />
          <div class="illustration-circle">
            <PawPrint class="illustration-icon" />
          </div>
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
            placeholder="搜索宠物名字、品种、特征或地点..."
            class="search-input"
          />
        </div>
        <div class="filter-bar">
          <div class="filter-group">
            <span class="filter-label">类型：</span>
            <div class="filter-buttons">
              <button
                :class="['filter-btn', { active: filterType === 'all' }]"
                @click="setFilterType('all')"
              >
                全部
              </button>
              <button
                :class="['filter-btn', { active: filterType === 'dog' }]"
                @click="setFilterType('dog')"
              >
                <Dog class="btn-small-icon" />
                狗狗
              </button>
              <button
                :class="['filter-btn', { active: filterType === 'cat' }]"
                @click="setFilterType('cat')"
              >
                <Cat class="btn-small-icon" />
                猫咪
              </button>
            </div>
          </div>
          <div class="filter-group">
            <span class="filter-label">状态：</span>
            <div class="filter-buttons">
              <button
                :class="['filter-btn', { active: filterStatus === 'all' }]"
                @click="setFilterStatus('all')"
              >
                全部
              </button>
              <button
                :class="['filter-btn', { active: filterStatus === 'missing' }]"
                @click="setFilterStatus('missing')"
              >
                <Search class="btn-small-icon" />
                寻找中
              </button>
              <button
                :class="['filter-btn', { active: filterStatus === 'found' }]"
                @click="setFilterStatus('found')"
              >
                <CheckCircle class="btn-small-icon" />
                已回家
              </button>
            </div>
          </div>
          <div class="filter-group">
            <span class="filter-label">排序：</span>
            <select v-model="sortBy" class="sort-select">
              <option value="latest">最新发布</option>
              <option value="reward">悬赏最高</option>
              <option value="status">状态优先</option>
            </select>
          </div>
        </div>
      </div>
    </section>

    <section class="pets-section">
      <div class="section-header">
        <h2 class="section-title">
          <PawPrint class="section-icon" />
          {{ currentSectionTitle }}
        </h2>
        <span class="section-count">共 {{ filteredPets.length }} 条记录</span>
      </div>

      <div v-if="filteredPets.length > 0" class="pets-grid">
        <PetCard
          v-for="pet in filteredPets"
          :key="pet.id"
          :pet="pet"
        />
      </div>

      <div v-else class="empty-state">
        <div class="empty-icon-wrapper">
          <Search class="empty-icon" />
        </div>
        <h3 class="empty-title">暂无符合条件的宠物</h3>
        <p class="empty-desc">
          尝试调整搜索条件或筛选器，或者
          <button class="text-btn" @click="resetFilters">
            重置筛选
          </button>
        </p>
        <div class="empty-actions">
          <button class="btn btn-primary" @click="openPublishModal = true">
            <Plus class="btn-icon" />
            发布走失信息
          </button>
        </div>
      </div>
    </section>

    <PublishPetModal v-model:open="openPublishModal" />
    <PublishClueModal v-model:open="openClueModal" />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { usePetsStore } from '../store/petsStore'
import { useCluesStore } from '../store/cluesStore'
import {
  PawPrint,
  Plus,
  Search,
  Heart,
  Dog,
  Cat,
  CheckCircle
} from 'lucide-vue-next'
import PetCard from '../components/PetCard.vue'
import PublishPetModal from '../components/PublishPetModal.vue'
import PublishClueModal from '../components/PublishClueModal.vue'

const petsStore = usePetsStore()
const cluesStore = useCluesStore()

const openPublishModal = ref(false)
const openClueModal = ref(false)

const searchKeyword = ref('')
const filterType = ref('all')
const filterStatus = ref('all')
const sortBy = ref('latest')

const filteredPets = computed(() => petsStore.filteredPets)

const currentSectionTitle = computed(() => {
  if (filterStatus.value === 'missing') return '正在寻找的毛孩子'
  if (filterStatus.value === 'found') return '已回家的毛孩子'
  return '走失宠物信息'
})

watch([searchKeyword, filterType, filterStatus, sortBy], () => {
  petsStore.setSearchKeyword(searchKeyword.value)
  petsStore.setFilterType(filterType.value)
  petsStore.setFilterStatus(filterStatus.value)
  petsStore.setSortBy(sortBy.value)
}, { immediate: true })

function setFilterType(type) {
  filterType.value = type
}

function setFilterStatus(status) {
  filterStatus.value = status
}

function resetFilters() {
  searchKeyword.value = ''
  filterType.value = 'all'
  filterStatus.value = 'all'
  sortBy.value = 'latest'
}
</script>

<style scoped>
.home-view {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.hero-section {
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.08) 0%, rgba(244, 114, 182, 0.05) 50%, rgba(139, 92, 246, 0.05) 100%);
  border-radius: var(--radius-xl);
  padding: 3rem 2rem;
  position: relative;
  overflow: hidden;
}

.hero-content {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 3rem;
  align-items: center;
  position: relative;
  z-index: 1;
}

.hero-title {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 0.75rem 0;
}

.title-icon {
  width: 3rem;
  height: 3rem;
  color: var(--primary-color);
  padding: 0.5rem;
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(244, 114, 182, 0.05) 100%);
  border-radius: var(--radius-lg);
}

.hero-subtitle {
  font-size: 1.125rem;
  color: var(--text-secondary);
  margin: 0 0 2rem 0;
  line-height: 1.6;
}

.hero-stats {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 2rem;
  padding: 1.25rem 1.5rem;
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  display: inline-flex;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.stat-number {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--primary-color);
}

.stat-label {
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.stat-divider {
  width: 1px;
  height: 2.5rem;
  background: var(--border-color);
}

.hero-actions {
  display: flex;
  gap: 1rem;
}

.btn-icon {
  width: 1.125rem;
  height: 1.125rem;
}

.hero-illustration {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.heart-icon {
  position: absolute;
  color: var(--primary-light);
  opacity: 0.3;
  animation: float 3s ease-in-out infinite;
}

.heart-1 {
  width: 2.5rem;
  height: 2.5rem;
  top: 1rem;
  right: 2rem;
  animation-delay: 0s;
}

.heart-2 {
  width: 1.75rem;
  height: 1.75rem;
  bottom: 2rem;
  left: 1rem;
  animation-delay: 1s;
}

.heart-3 {
  width: 2rem;
  height: 2rem;
  top: 3rem;
  left: 3rem;
  animation-delay: 2s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.illustration-circle {
  width: 12rem;
  height: 12rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(244, 114, 182, 0.05) 100%);
  border-radius: 50%;
  border: 3px dashed rgba(236, 72, 153, 0.2);
}

.illustration-icon {
  width: 5rem;
  height: 5rem;
  color: var(--primary-color);
  opacity: 0.6;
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

.pets-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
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
  gap: 0.625rem;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.section-icon {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--primary-color);
}

.section-count {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.pets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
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

.text-btn {
  background: none;
  color: var(--primary-color);
  font-size: inherit;
  padding: 0;
  text-decoration: underline;
}

.text-btn:hover {
  color: var(--primary-dark);
}

.empty-actions {
  display: flex;
  justify-content: center;
}

@media (max-width: 1024px) {
  .hero-content {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .hero-illustration {
    display: none;
  }
}

@media (max-width: 768px) {
  .hero-section {
    padding: 2rem 1rem;
  }

  .hero-title {
    font-size: 1.75rem;
  }

  .title-icon {
    width: 2.25rem;
    height: 2.25rem;
  }

  .hero-stats {
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem;
  }

  .stat-divider {
    width: 3rem;
    height: 1px;
  }

  .hero-actions {
    flex-direction: column;
  }

  .search-section {
    padding: 1rem;
  }

  .filter-bar {
    gap: 1rem;
  }

  .pets-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 1rem;
  }
}

@media (max-width: 640px) {
  .filter-group {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .pets-grid {
    grid-template-columns: 1fr;
  }
}
</style>
