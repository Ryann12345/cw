<template>
  <div class="contacts-view">
    <section class="page-header">
      <div class="header-content">
        <div class="header-text">
          <h1 class="page-title">
            <Phone class="title-icon" />
            联系记录
          </h1>
          <p class="page-subtitle">
            记录与线索提供者的沟通情况，跟踪寻宠进度
          </p>
        </div>
      </div>
    </section>

    <section class="stats-section">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon-wrapper total">
            <FileText class="stat-icon" />
          </div>
          <div class="stat-info">
            <span class="stat-number">{{ stats.total }}</span>
            <span class="stat-label">总记录数</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon-wrapper found">
            <CheckCircle class="stat-icon" />
          </div>
          <div class="stat-info">
            <span class="stat-number">{{ stats.found }}</span>
            <span class="stat-label">找到宠物</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon-wrapper useful">
            <HelpCircle class="stat-icon" />
          </div>
          <div class="stat-info">
            <span class="stat-number">{{ stats.useful }}</span>
            <span class="stat-label">有帮助</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon-wrapper invalid">
            <XCircle class="stat-icon" />
          </div>
          <div class="stat-info">
            <span class="stat-number">{{ stats.invalid }}</span>
            <span class="stat-label">无效线索</span>
          </div>
        </div>
      </div>
    </section>

    <section class="filter-section">
      <div class="filter-container">
        <div class="filter-group">
          <span class="filter-label">结果筛选：</span>
          <div class="filter-buttons">
            <button
              :class="['filter-btn', { active: filterResult === 'all' }]"
              @click="setFilterResult('all')"
            >
              全部
            </button>
            <button
              :class="['filter-btn', { active: filterResult === 'found' }]"
              @click="setFilterResult('found')"
            >
              <CheckCircle class="btn-small-icon" />
              找到
            </button>
            <button
              :class="['filter-btn', { active: filterResult === 'useful' }]"
              @click="setFilterResult('useful')"
            >
              <HelpCircle class="btn-small-icon" />
              有帮助
            </button>
            <button
              :class="['filter-btn', { active: filterResult === 'invalid' }]"
              @click="setFilterResult('invalid')"
            >
              <XCircle class="btn-small-icon" />
              无效
            </button>
            <button
              :class="['filter-btn', { active: filterResult === 'unknown' }]"
              @click="setFilterResult('unknown')"
            >
              <Clock class="btn-small-icon" />
              待跟进
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="records-section">
      <div v-if="filteredRecords.length > 0" class="records-list">
        <div
          v-for="record in filteredRecords"
          :key="record.id"
          class="record-card card"
        >
          <div class="record-header">
            <div class="header-left">
              <div class="contact-person">
                <User class="person-icon" />
                <span class="person-name">{{ record.contactName }}</span>
              </div>
              <span class="contact-method">
                <MessageCircle class="method-icon" />
                {{ record.contactMethod }}
              </span>
            </div>
            <div class="header-right">
              <span class="contact-time">
                <Clock class="time-icon" />
                {{ formatDateTime(record.contactTime) }}
              </span>
              <span :class="['result-badge', `result-${record.result}`]">
                <component :is="resultIcon(record.result)" class="badge-icon" />
                {{ resultLabel(record.result) }}
              </span>
            </div>
          </div>

          <div v-if="record.petId || record.clueId" class="record-context">
            <div v-if="record.petId && getPetById(record.petId)" class="context-item">
              <PawPrint class="context-icon" />
              <span class="context-label">关联宠物：</span>
              <router-link
                :to="`/pet/${record.petId}`"
                class="context-link"
              >
                {{ getPetById(record.petId)?.name }}
              </router-link>
            </div>
            <div v-if="record.clueId && getClueById(record.clueId)" class="context-item">
              <MapPin class="context-icon" />
              <span class="context-label">线索地点：</span>
              <span class="context-value">
                {{ getClueById(record.clueId)?.location }}
              </span>
            </div>
          </div>

          <div class="record-content">
            <div class="content-section">
              <h4 class="section-title">联系内容</h4>
              <p class="content-text">{{ record.content }}</p>
            </div>
            <div v-if="record.nextAction" class="content-section">
              <h4 class="section-title">下一步行动</h4>
              <p class="content-text next-action">{{ record.nextAction }}</p>
            </div>
          </div>

          <div class="record-footer">
            <span class="create-time">
              <Calendar class="footer-icon" />
              记录时间：{{ formatDateTime(record.createdAt) }}
            </span>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <div class="empty-icon-wrapper">
          <FileText class="empty-icon" />
        </div>
        <h3 class="empty-title">暂无联系记录</h3>
        <p class="empty-desc">
          当您与线索提供者联系后，可以在此记录沟通情况
        </p>
        <div class="empty-actions">
          <router-link to="/clues" class="btn btn-primary">
            <Search class="btn-icon" />
            查看线索
          </router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useContactsStore } from '../store/contactsStore'
import { usePetsStore } from '../store/petsStore'
import { useCluesStore } from '../store/cluesStore'
import {
  Phone,
  FileText,
  CheckCircle,
  HelpCircle,
  XCircle,
  Clock,
  User,
  MessageCircle,
  PawPrint,
  MapPin,
  Calendar,
  Search
} from 'lucide-vue-next'
import dayjs from 'dayjs'

const contactsStore = useContactsStore()
const petsStore = usePetsStore()
const cluesStore = useCluesStore()

const filterResult = ref('all')

const stats = computed(() => contactsStore.stats)
const filteredRecords = computed(() => contactsStore.filteredRecords)

watch(filterResult, () => {
  contactsStore.setFilterResult(filterResult.value)
}, { immediate: true })

function setFilterResult(result) {
  filterResult.value = result
}

function getPetById(id) {
  return petsStore.getPetById(id)
}

function getClueById(id) {
  return cluesStore.getClueById(id)
}

function formatDateTime(date) {
  return dayjs(date).format('YYYY年MM月DD日 HH:mm')
}

function resultIcon(result) {
  switch (result) {
    case 'found': return CheckCircle
    case 'useful': return HelpCircle
    case 'invalid': return XCircle
    default: return Clock
  }
}

function resultLabel(result) {
  switch (result) {
    case 'found': return '找到宠物'
    case 'useful': return '有帮助'
    case 'invalid': return '无效'
    default: return '待跟进'
  }
}
</script>

<style scoped>
.contacts-view {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.page-header {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(236, 72, 153, 0.05) 100%);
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
  color: var(--success-color);
}

.page-subtitle {
  font-size: 0.9375rem;
  color: var(--text-secondary);
  margin: 0;
}

.stats-section {
  display: flex;
}

.stats-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.stat-icon-wrapper {
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.stat-icon-wrapper.total {
  background: rgba(139, 92, 246, 0.1);
  color: var(--accent-color);
}

.stat-icon-wrapper.found {
  background: rgba(16, 185, 129, 0.1);
  color: var(--success-color);
}

.stat-icon-wrapper.useful {
  background: rgba(245, 158, 11, 0.1);
  color: var(--warning-color);
}

.stat-icon-wrapper.invalid {
  background: rgba(239, 68, 68, 0.1);
  color: var(--error-color);
}

.stat-icon {
  width: 1.5rem;
  height: 1.5rem;
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.stat-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.filter-section {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
  padding: 1rem 1.5rem;
}

.filter-container {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.5rem;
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
  flex-wrap: wrap;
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

.records-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.record-card {
  padding: 1.25rem;
  transition: all var(--transition-normal);
}

.record-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.contact-person {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.person-icon {
  width: 2rem;
  height: 2rem;
  padding: 0.375rem;
  background: rgba(236, 72, 153, 0.1);
  color: var(--primary-color);
  border-radius: var(--radius-full);
}

.person-name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.contact-method {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  padding: 0.25rem 0.625rem;
  border-radius: var(--radius-full);
}

.method-icon {
  width: 0.75rem;
  height: 0.75rem;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

.contact-time {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.time-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.result-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.375rem 0.75rem;
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 500;
}

.badge-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.result-found {
  background: rgba(16, 185, 129, 0.1);
  color: var(--success-color);
}

.result-useful {
  background: rgba(245, 158, 11, 0.1);
  color: var(--warning-color);
}

.result-invalid {
  background: rgba(239, 68, 68, 0.1);
  color: var(--error-color);
}

.result-unknown {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.record-context {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px dashed var(--border-color);
}

.context-item {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.8125rem;
}

.context-icon {
  width: 0.875rem;
  height: 0.875rem;
  color: var(--primary-color);
}

.context-label {
  color: var(--text-secondary);
}

.context-link {
  color: var(--primary-color);
  font-weight: 500;
  text-decoration: none;
}

.context-link:hover {
  text-decoration: underline;
}

.context-value {
  color: var(--text-primary);
  font-weight: 500;
}

.record-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1rem;
}

.content-section {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.section-title {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
}

.content-text {
  font-size: 0.875rem;
  line-height: 1.7;
  color: var(--text-primary);
  margin: 0;
  padding: 0.75rem;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
}

.content-text.next-action {
  background: rgba(245, 158, 11, 0.05);
  border-left: 3px solid var(--warning-color);
}

.record-footer {
  display: flex;
  align-items: center;
  padding-top: 0.75rem;
  border-top: 1px solid var(--bg-tertiary);
}

.create-time {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  color: var(--text-light);
}

.footer-icon {
  width: 0.875rem;
  height: 0.875rem;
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
}

.btn-icon {
  width: 1rem;
  height: 1rem;
}

@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .page-header {
    padding: 1.5rem 1rem;
  }

  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }

  .page-title {
    font-size: 1.5rem;
  }

  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }

  .stat-card {
    justify-content: center;
  }

  .filter-section {
    padding: 1rem;
  }

  .filter-group {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .record-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .header-right {
    width: 100%;
    justify-content: space-between;
  }

  .record-context {
    flex-direction: column;
  }

  .empty-actions {
    flex-direction: column;
  }

  .empty-actions a {
    justify-content: center;
  }
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
