<template>
  <Teleport to="body">
    <div v-if="open" class="modal-overlay" @click.self="closeModal">
      <div class="modal-container">
        <div class="modal-header">
          <div class="header-title">
            <Phone class="header-icon" />
            <h2>记录联系情况</h2>
          </div>
          <button class="close-btn" @click="closeModal">
            <X />
          </button>
        </div>

        <form class="modal-form" @submit.prevent="handleSubmit">
          <div v-if="pet" class="context-info">
            <div class="context-item">
              <PawPrint class="context-icon" />
              <div class="context-text">
                <span class="context-label">关联宠物</span>
                <span class="context-value">{{ pet.name }} - {{ pet.breed || typeText }}</span>
              </div>
            </div>
            <div v-if="clue" class="context-item">
              <MapPin class="context-icon" />
              <div class="context-text">
                <span class="context-label">线索地点</span>
                <span class="context-value">{{ clue.location }}</span>
              </div>
            </div>
          </div>

          <div class="form-section">
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">联系人</label>
                <input
                  v-model="formData.contactName"
                  type="text"
                  placeholder="联系人姓名或称呼"
                />
              </div>
              <div class="form-group">
                <label class="form-label">联系方式 *</label>
                <input
                  v-model="formData.contactMethod"
                  type="text"
                  placeholder="如：电话、微信、短信等"
                  required
                />
              </div>
              <div class="form-group full-width">
                <label class="form-label">联系时间</label>
                <input
                  v-model="formData.contactTime"
                  type="datetime-local"
                />
              </div>
              <div class="form-group full-width">
                <label class="form-label">联系内容 *</label>
                <textarea
                  v-model="formData.content"
                  placeholder="请详细记录联系的内容、对方提供的信息等"
                  rows="4"
                  required
                ></textarea>
              </div>
              <div class="form-group full-width">
                <label class="form-label">下一步行动</label>
                <textarea
                  v-model="formData.nextAction"
                  placeholder="记录接下来需要做的事情"
                  rows="2"
                ></textarea>
              </div>
              <div class="form-group">
                <label class="form-label">联系结果</label>
                <div class="result-options">
                  <label
                    v-for="option in resultOptions"
                    :key="option.value"
                    :class="['result-option', { active: formData.result === option.value }]"
                  >
                    <input
                      type="radio"
                      :value="option.value"
                      v-model="formData.result"
                      class="hidden-radio"
                    />
                    <component :is="option.icon" class="option-icon" />
                    <span class="option-label">{{ option.label }}</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">
              取消
            </button>
            <button type="submit" class="btn btn-primary btn-lg" :disabled="submitting">
              <span v-if="submitting">保存中...</span>
              <span v-else>保存记录</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { useContactsStore } from '../store/contactsStore'
import {
  Phone,
  X,
  PawPrint,
  MapPin,
  CheckCircle,
  HelpCircle,
  AlertCircle
} from 'lucide-vue-next'
import dayjs from 'dayjs'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  clue: {
    type: Object,
    default: null
  },
  pet: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:open'])

const contactsStore = useContactsStore()

const submitting = ref(false)

const resultOptions = [
  { value: 'useful', label: '有帮助', icon: CheckCircle },
  { value: 'found', label: '找到宠物', icon: CheckCircle },
  { value: 'invalid', label: '无效线索', icon: AlertCircle },
  { value: 'unknown', label: '待跟进', icon: HelpCircle }
]

const typeText = computed(() => {
  if (!props.pet) return ''
  switch (props.pet.type) {
    case 'dog': return '狗狗'
    case 'cat': return '猫咪'
    default: return '其他'
  }
})

const defaultFormData = () => ({
  contactName: props.clue?.reporterName || '',
  contactMethod: 'phone',
  contactTime: dayjs().format('YYYY-MM-DDTHH:mm'),
  content: '',
  nextAction: '',
  result: 'unknown'
})

const formData = ref(defaultFormData())

watch(() => props.open, (isOpen) => {
  if (isOpen) {
    formData.value = defaultFormData()
  }
})

function closeModal() {
  emit('update:open', false)
}

async function handleSubmit() {
  submitting.value = true

  try {
    const data = {
      petId: props.pet?.id || null,
      clueId: props.clue?.id || null,
      ...formData.value
    }

    contactsStore.addRecord(data)

    closeModal()
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
  backdrop-filter: blur(4px);
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-container {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  max-width: 550px;
  width: 100%;
  max-height: calc(100vh - 2rem);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--bg-tertiary);
}

.header-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.header-icon {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--primary-color);
}

.header-title h2 {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.close-btn {
  padding: 0.5rem;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  background: transparent;
  transition: all var(--transition-fast);
}

.close-btn:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.modal-form {
  overflow-y: auto;
  padding: 1.5rem;
}

.context-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.05) 0%, rgba(244, 114, 182, 0.03) 100%);
  border-radius: var(--radius-lg);
  margin-bottom: 1.5rem;
}

.context-item {
  display: flex;
  align-items: flex-start;
  gap: 0.625rem;
}

.context-icon {
  width: 1rem;
  height: 1rem;
  color: var(--primary-color);
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.context-text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.context-label {
  font-size: 0.75rem;
  color: var(--text-light);
}

.context-value {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-primary);
}

.form-section {
  margin-bottom: 1.5rem;
}

.form-section:last-child {
  margin-bottom: 0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 0.375rem;
}

.form-label::after {
  content: '*';
  color: var(--error-color);
  margin-left: 2px;
  opacity: 0;
}

.form-label:has(+ input:required)::after,
.form-label:has(+ select:required)::after,
.form-label:has(+ textarea:required)::after {
  opacity: 1;
}

.result-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
}

.result-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border: 2px solid var(--border-color);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.result-option:hover {
  border-color: var(--primary-light);
  background: rgba(236, 72, 153, 0.02);
}

.result-option.active {
  border-color: var(--primary-color);
  background: rgba(236, 72, 153, 0.08);
}

.hidden-radio {
  display: none;
}

.option-icon {
  width: 1rem;
  height: 1rem;
  color: var(--text-secondary);
}

.result-option.active .option-icon {
  color: var(--primary-color);
}

.option-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.result-option.active .option-label {
  color: var(--text-primary);
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--bg-tertiary);
  background: var(--bg-secondary);
}

@media (max-width: 640px) {
  .modal-container {
    max-height: 100vh;
    border-radius: 0;
  }

  .modal-header {
    padding: 1rem;
  }

  .modal-form {
    padding: 1rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .result-options {
    grid-template-columns: 1fr;
  }

  .modal-footer {
    padding: 0.875rem 1rem;
  }
}
</style>
