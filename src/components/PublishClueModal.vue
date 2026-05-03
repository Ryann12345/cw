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
          <div class="form-section info-banner-section">
            <div class="info-banner">
              <Heart class="banner-icon" />
              <div class="banner-content">
                <h3 class="banner-title">感谢您提供线索！</h3>
                <p class="banner-text">您的每一个细节都可能帮助毛孩子回家。请尽可能详细地描述看到的动物特征和行为。</p>
              </div>
            </div>
          </div>

          <div class="form-two-columns">
            <div class="form-column left-column">
              <div class="form-section">
                <h3 class="section-title">
                  <MapPin class="section-icon" />
                  目击地点
                </h3>
                <div class="form-field-group">
                  <div class="form-group field-full">
                    <label class="form-label">详细地址 <span class="required">*</span></label>
                    <input
                      v-model="formData.location"
                      type="text"
                      placeholder="例如：阳光小区北门便利店门口、万达广场2号门附近"
                      :class="{ 'field-error': errors.location }"
                    />
                    <p v-if="errors.location" class="field-error-message">{{ errors.location }}</p>
                  </div>

                  <div class="form-row">
                    <div class="form-group field-half">
                      <label class="form-label">目击时间 <span class="required">*</span></label>
                      <input
                        v-model="formData.time"
                        type="datetime-local"
                        :class="{ 'field-error': errors.time }"
                      />
                      <p v-if="errors.time" class="field-error-message">{{ errors.time }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-section">
                <h3 class="section-title">
                  <PawPrint class="section-icon" />
                  关联信息
                </h3>
                <div class="form-field-group">
                  <div class="form-row">
                    <div class="form-group field-half">
                      <label class="form-label">关联宠物（可选）</label>
                      <select v-model="formData.petId">
                        <option value="">暂不关联 - 系统自动匹配</option>
                        <option
                          v-for="pet in missingPets"
                          :key="pet.id"
                          :value="pet.id"
                        >
                          {{ pet.name }} - {{ pet.breed || pet.type }}
                        </option>
                      </select>
                    </div>
                    <div class="form-group field-half">
                      <label class="form-label">动物类型</label>
                      <select v-model="animalType">
                        <option value="">请选择类型</option>
                        <option value="dog">狗狗</option>
                        <option value="cat">猫咪</option>
                        <option value="other">其他</option>
                      </select>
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
            </div>

            <div class="form-column right-column">
              <div class="form-section">
                <h3 class="section-title">
                  <FileText class="section-icon" />
                  动物描述
                </h3>
                <div class="form-field-group">
                  <div class="form-group field-full">
                    <label class="form-label">详细描述 <span class="required">*</span></label>
                    <textarea
                      v-model="formData.description"
                      placeholder="请尽可能详细描述看到的动物特征，例如：
- 看到一只金毛在便利店门口徘徊
- 左后腿好像有点跛
- 脖子上有红色项圈
- 见到人会摇尾巴，看起来很温顺"
                      rows="7"
                      :class="{ 'field-error': errors.description }"
                    ></textarea>
                    <p v-if="errors.description" class="field-error-message">{{ errors.description }}</p>
                  </div>

                  <div class="form-group field-full">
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
                    <p class="form-hint">例如：金毛、短腿、异瞳、蓝色项圈、左后腿跛行等</p>
                  </div>
                </div>
              </div>

              <div class="form-section">
                <h3 class="section-title">
                  <Phone class="section-icon" />
                  您的联系方式
                </h3>
                <div class="form-field-group">
                  <div class="form-row">
                    <div class="form-group field-half">
                      <label class="form-label">称呼</label>
                      <input
                        v-model="formData.reporterName"
                        type="text"
                        placeholder="您的称呼"
                      />
                    </div>
                    <div class="form-group field-half">
                      <label class="form-label">手机号 <span class="required">*</span></label>
                      <input
                        v-model="formData.reporterContact"
                        type="tel"
                        placeholder="请输入11位手机号"
                        :class="{ 'field-error': errors.reporterContact }"
                      />
                      <p v-if="errors.reporterContact" class="field-error-message">{{ errors.reporterContact }}</p>
                    </div>
                  </div>
                  <p class="form-hint full-hint">
                    <Shield class="hint-icon" />
                    您的联系方式仅会提供给相关宠物主人，我们会保护您的隐私
                  </p>
                </div>
              </div>
            </div>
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
import { ref, watch, reactive, computed } from 'vue'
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
  Shield,
  FileText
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

const errors = reactive({
  location: '',
  time: '',
  description: '',
  reporterContact: ''
})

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
  if (isOpen) {
    document.body.style.overflow = 'hidden'
    clearErrors()
  } else {
    document.body.style.overflow = ''
    formData.value = defaultFormData()
    animalType.value = ''
  }
})

function clearErrors() {
  errors.location = ''
  errors.time = ''
  errors.description = ''
  errors.reporterContact = ''
}

function validateForm() {
  clearErrors()
  let isValid = true

  if (!formData.value.location.trim()) {
    errors.location = '请输入目击地点'
    isValid = false
  }

  if (!formData.value.time) {
    errors.time = '请选择目击时间'
    isValid = false
  }

  if (!formData.value.description.trim()) {
    errors.description = '请输入详细描述'
    isValid = false
  } else if (formData.value.description.trim().length < 10) {
    errors.description = '描述内容太短，请尽量详细描述'
    isValid = false
  }

  const phoneRegex = /^1[3-9]\d{9}$/
  if (!formData.value.reporterContact.trim()) {
    errors.reporterContact = '请输入手机号'
    isValid = false
  } else if (!phoneRegex.test(formData.value.reporterContact.trim())) {
    errors.reporterContact = '请输入正确的11位手机号'
    isValid = false
  }

  return isValid
}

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
  if (!validateForm()) {
    return
  }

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
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1.5rem;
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
  max-width: 900px;
  width: 100%;
  max-height: calc(100vh - 3rem);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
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
  padding: 1.25rem 1.75rem;
  border-bottom: 1px solid var(--bg-tertiary);
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.03) 0%, transparent 100%);
}

.header-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.header-icon {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--success-color);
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
  overflow-x: hidden;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.info-banner-section {
  margin-bottom: 0;
}

.info-banner {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem 1.75rem;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(236, 72, 153, 0.03) 100%);
  border-bottom: 1px solid rgba(16, 185, 129, 0.1);
}

.banner-icon {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--success-color);
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.banner-content {
  flex: 1;
}

.banner-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 0.25rem 0;
}

.banner-text {
  font-size: 0.8125rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.6;
}

.form-two-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
  flex: 1;
  min-height: 0;
}

.form-column {
  padding: 1.5rem 1.75rem;
  overflow-y: auto;
}

.left-column {
  border-right: 1px solid var(--bg-tertiary);
}

.form-section {
  margin-bottom: 1.75rem;
}

.form-section:last-child {
  margin-bottom: 0;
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

.form-field-group {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

.form-row {
  display: flex;
  gap: 0.875rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.form-group.field-full {
  width: 100%;
}

.form-group.field-half {
  width: 50%;
}

.form-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.required {
  color: var(--error-color);
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  transition: all var(--transition-fast);
  background: var(--bg-primary);
  box-sizing: border-box;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(236, 72, 153, 0.1);
  outline: none;
}

.form-group input::placeholder,
.form-group textarea::placeholder {
  color: var(--text-light);
  white-space: pre-line;
}

.form-group .field-error {
  border-color: var(--error-color);
}

.form-group .field-error:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.field-error-message {
  font-size: 0.75rem;
  color: var(--error-color);
  margin: 0;
}

.form-hint {
  font-size: 0.75rem;
  color: var(--text-light);
  margin: 0.25rem 0 0 0;
}

.form-hint.full-hint {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.hint-icon {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

.photo-upload-area {
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  text-align: center;
  cursor: pointer;
  transition: all var(--transition-fast);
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
  max-height: 150px;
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
  padding: 0.625rem 0.875rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  min-height: 44px;
  transition: all var(--transition-fast);
}

.tags-input-wrapper:focus-within {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(236, 72, 153, 0.1);
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.625rem;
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
  font-size: 0.8125rem;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.875rem;
  padding: 1rem 1.75rem;
  border-top: 1px solid var(--bg-tertiary);
  background: var(--bg-secondary);
}

@media (max-width: 850px) {
  .form-two-columns {
    grid-template-columns: 1fr;
  }

  .left-column {
    border-right: none;
    border-bottom: 1px solid var(--bg-tertiary);
  }

  .modal-container {
    max-height: 100vh;
    max-width: 100vw;
    border-radius: 0;
  }

  .modal-overlay {
    padding: 0;
  }

  .info-banner {
    padding: 1rem;
  }
}

@media (max-width: 640px) {
  .modal-header {
    padding: 1rem;
  }

  .form-column {
    padding: 1rem;
  }

  .form-row {
    flex-direction: column;
  }

  .form-group.field-half {
    width: 100%;
  }

  .modal-footer {
    padding: 0.875rem 1rem;
    flex-direction: column-reverse;
  }

  .modal-footer button {
    width: 100%;
  }
}
</style>
