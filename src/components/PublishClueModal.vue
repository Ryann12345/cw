<template>
  <Teleport to="body">
    <div v-if="open" class="modal-overlay" @click.self="closeModal">
      <div class="modal-container">
        <div class="modal-header">
          <div class="header-title">
            <Search class="header-icon" />
            <h2>提供目击线索</h2>
          </div>
          <button class="close-btn" @click="closeModal">
            <X />
          </button>
        </div>

        <form class="modal-form" @submit.prevent="handleSubmit">
          <div class="form-section">
            <div class="info-banner">
              <Heart class="banner-icon" />
              <p>感谢您提供线索！您的每一个细节都可能帮助毛孩子回家。</p>
            </div>
          </div>

          <div class="form-section">
            <h3 class="section-title">
              <MapPin class="section-icon" />
              目击地点
            </h3>
            <div class="form-grid">
              <div class="form-group full-width">
                <label class="form-label">详细地址 *</label>
                <input
                  v-model="formData.location"
                  type="text"
                  placeholder="例如：阳光小区北门便利店门口"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label">目击时间 *</label>
                <input
                  v-model="formData.time"
                  type="datetime-local"
                  required
                />
              </div>
            </div>
          </div>

          <div class="form-section">
            <h3 class="section-title">
              <PawPrint class="section-icon" />
              动物描述
            </h3>
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">关联宠物（可选）</label>
                <select v-model="formData.petId">
                  <option value="">暂不关联 - 系统将自动匹配</option>
                  <option
                    v-for="pet in missingPets"
                    :key="pet.id"
                    :value="pet.id"
                  >
                    {{ pet.name }} - {{ pet.breed || pet.type }}
                  </option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">动物类型</label>
                <select v-model="animalType">
                  <option value="">请选择类型</option>
                  <option value="dog">狗狗</option>
                  <option value="cat">猫咪</option>
                  <option value="other">其他</option>
                </select>
              </div>
              <div class="form-group full-width">
                <label class="form-label">详细描述 *</label>
                <textarea
                  v-model="formData.description"
                  placeholder="请尽可能详细描述看到的动物特征，例如：看到一只金毛在便利店门口徘徊，左后腿好像有点跛"
                  rows="4"
                  required
                ></textarea>
              </div>
              <div class="form-group full-width">
                <label class="form-label">特征标签</label>
                <div class="tags-input-wrapper">
                  <span
                    v-for="(tag, index) in formData.features"
                    :key="index"
                    class="tag"
                  >
                    {{ tag }}
                    <button
                      type="button"
                      class="tag-remove"
                      @click="removeFeature(index)"
                    >
                      <X class="tag-remove-icon" />
                    </button>
                  </span>
                  <input
                    v-model="newFeature"
                    type="text"
                    @keyup.enter="addFeature"
                    placeholder="输入特征后按回车添加"
                    class="tags-input"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="form-section">
            <h3 class="section-title">
              <Camera class="section-icon" />
              照片（可选）
            </h3>
            <div class="photo-upload-area" @click="triggerPhotoUpload">
              <div v-if="formData.photo" class="photo-preview">
                <img :src="formData.photo" alt="线索照片" />
                <button type="button" class="remove-photo" @click.stop="removePhoto">
                  <X />
                </button>
              </div>
              <div v-else class="photo-placeholder">
                <Image class="placeholder-icon" />
                <span>点击上传照片</span>
                <p>如果有拍到照片可以上传，有助于确认</p>
              </div>
            </div>
            <input
              ref="photoInput"
              type="file"
              accept="image/*"
              class="hidden-input"
              @change="handlePhotoChange"
            />
          </div>

          <div class="form-section">
            <h3 class="section-title">
              <Phone class="section-icon" />
              您的联系方式
            </h3>
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">称呼</label>
                <input
                  v-model="formData.reporterName"
                  type="text"
                  placeholder="您的称呼"
                />
              </div>
              <div class="form-group">
                <label class="form-label">联系方式</label>
                <input
                  v-model="formData.reporterContact"
                  type="text"
                  placeholder="手机号或其他联系方式"
                />
              </div>
            </div>
            <p class="form-hint">
              <Shield class="hint-icon" />
              您的联系方式仅会提供给相关宠物主人，我们会保护您的隐私
            </p>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">
              取消
            </button>
            <button type="submit" class="btn btn-primary btn-lg" :disabled="submitting">
              <span v-if="submitting">提交中...</span>
              <span v-else>提交线索</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { usePetsStore } from '../store/petsStore'
import { useCluesStore } from '../store/cluesStore'
import {
  Search,
  X,
  Heart,
  MapPin,
  PawPrint,
  Camera,
  Image,
  Phone,
  Shield
} from 'lucide-vue-next'
import dayjs from 'dayjs'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:open'])

const petsStore = usePetsStore()
const cluesStore = useCluesStore()

const submitting = ref(false)
const newFeature = ref('')
const animalType = ref('')
const photoInput = ref(null)

const missingPets = computed(() => petsStore.missingPets)

const defaultFormData = () => ({
  petId: '',
  location: '',
  time: dayjs().format('YYYY-MM-DDTHH:mm'),
  description: '',
  reporterName: '',
  reporterContact: '',
  photo: null,
  features: []
})

const formData = ref(defaultFormData())

watch(() => props.open, (isOpen) => {
  if (!isOpen) {
    formData.value = defaultFormData()
    animalType.value = ''
  }
})

function closeModal() {
  emit('update:open', false)
}

function triggerPhotoUpload() {
  photoInput.value?.click()
}

function handlePhotoChange(event) {
  const file = event.target.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      formData.value.photo = e.target?.result
    }
    reader.readAsDataURL(file)
  }
}

function removePhoto() {
  formData.value.photo = null
  if (photoInput.value) {
    photoInput.value.value = ''
  }
}

function addFeature() {
  const value = newFeature.value.trim()
  if (value && !formData.value.features.includes(value)) {
    formData.value.features.push(value)
  }
  newFeature.value = ''
}

function removeFeature(index) {
  formData.value.features.splice(index, 1)
}

async function handleSubmit() {
  submitting.value = true

  try {
    const data = { ...formData.value }
    if (!data.petId) {
      data.petId = null
    }
    if (!data.photo) {
      data.photo = null
    }

    const newClue = cluesStore.addClue(data)

    if (data.petId) {
      const pet = petsStore.getPetById(data.petId)
      if (pet) {
        const score = cluesStore.calculateMatchScore(newClue, pet)
        cluesStore.updateClue(newClue.id, { matchScore: score })
      }
    } else {
      cluesStore.autoAssociateClues()
    }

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
  max-width: 600px;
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

.form-section {
  margin-bottom: 1.75rem;
}

.form-section:last-child {
  margin-bottom: 0;
}

.info-banner {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem;
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.05) 0%, rgba(244, 114, 182, 0.05) 100%);
  border: 1px solid rgba(236, 72, 153, 0.15);
  border-radius: var(--radius-lg);
}

.banner-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: var(--primary-color);
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.info-banner p {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.6;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--primary-light);
}

.section-icon {
  width: 1rem;
  height: 1rem;
  color: var(--primary-color);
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

.photo-upload-area {
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  text-align: center;
  cursor: pointer;
  transition: all var(--transition-fast);
  position: relative;
}

.photo-upload-area:hover {
  border-color: var(--primary-color);
  background: rgba(236, 72, 153, 0.02);
}

.photo-preview {
  position: relative;
  display: inline-block;
}

.photo-preview img {
  max-width: 200px;
  max-height: 200px;
  border-radius: var(--radius-md);
  object-fit: cover;
}

.remove-photo {
  position: absolute;
  top: -0.5rem;
  right: -0.5rem;
  width: 1.75rem;
  height: 1.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--error-color);
  color: white;
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-sm);
}

.photo-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-secondary);
}

.placeholder-icon {
  width: 2.5rem;
  height: 2.5rem;
  color: var(--text-light);
}

.photo-placeholder span {
  font-weight: 500;
  color: var(--text-primary);
}

.photo-placeholder p {
  font-size: 0.75rem;
  color: var(--text-light);
  margin: 0;
}

.hidden-input {
  display: none;
}

.tags-input-wrapper {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  min-height: 42px;
}

.tags-input-wrapper:focus-within {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(236, 72, 153, 0.1);
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  background: rgba(139, 92, 246, 0.1);
  color: var(--accent-color);
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
}

.tag-remove {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.125rem;
  background: transparent;
  border-radius: var(--radius-sm);
  color: var(--accent-color);
  transition: all var(--transition-fast);
}

.tag-remove:hover {
  background: rgba(239, 68, 68, 0.1);
  color: var(--error-color);
}

.tag-remove-icon {
  width: 0.75rem;
  height: 0.75rem;
}

.tags-input {
  flex: 1;
  min-width: 100px;
  border: none;
  outline: none;
  padding: 0.25rem 0;
  background: transparent;
}

.form-hint {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: var(--text-light);
  margin-top: 0.5rem;
}

.hint-icon {
  width: 1rem;
  height: 1rem;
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

  .modal-footer {
    padding: 0.875rem 1rem;
  }
}
</style>
