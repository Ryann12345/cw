<template>
  <Teleport to="body">
    <div v-if="open" class="modal-overlay" @click.self="closeModal">
      <div class="modal-container">
        <div class="modal-header">
          <div class="header-title">
            <PawPrint class="header-icon" />
            <h2>发布走失宠物信息</h2>
          </div>
          <button class="close-btn" @click="closeModal">
            <X />
          </button>
        </div>

        <form class="modal-form" @submit.prevent="handleSubmit">
          <div class="form-two-columns">
            <div class="form-column left-column">
              <div class="form-section">
                <h3 class="section-title">
                  <Camera class="section-icon" />
                  宠物照片
                </h3>
                <div class="photo-upload-area" @click="triggerPhotoUpload">
                  <div v-if="formData.photo" class="photo-preview">
                    <img :src="formData.photo" alt="宠物照片" />
                    <button type="button" class="remove-photo" @click.stop="removePhoto">
                      <X />
                    </button>
                  </div>
                  <div v-else class="photo-placeholder">
                    <Image class="placeholder-icon" />
                    <span>点击上传照片</span>
                    <p>支持 JPG、PNG 格式</p>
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
                  <Info class="section-icon" />
                  基本信息
                </h3>
                <div class="form-field-group">
                  <div class="form-row">
                    <div class="form-group field-half">
                      <label class="form-label">宠物名字 <span class="required">*</span></label>
                      <input
                        v-model="formData.name"
                        type="text"
                        placeholder="例如：豆豆、咪咪"
                        :class="{ 'field-error': errors.name }"
                      />
                      <p v-if="errors.name" class="field-error-message">{{ errors.name }}</p>
                    </div>
                    <div class="form-group field-half">
                      <label class="form-label">宠物类型 <span class="required">*</span></label>
                      <select
                        v-model="formData.type"
                        :class="{ 'field-error': errors.type }"
                      >
                        <option value="">请选择类型</option>
                        <option value="dog">狗狗</option>
                        <option value="cat">猫咪</option>
                        <option value="other">其他</option>
                      </select>
                      <p v-if="errors.type" class="field-error-message">{{ errors.type }}</p>
                    </div>
                  </div>

                  <div class="form-row">
                    <div class="form-group field-half">
                      <label class="form-label">品种</label>
                      <input
                        v-model="formData.breed"
                        type="text"
                        placeholder="例如：金毛、英短蓝猫"
                      />
                    </div>
                    <div class="form-group field-half">
                      <label class="form-label">毛色</label>
                      <input
                        v-model="formData.color"
                        type="text"
                        placeholder="例如：金黄色、灰蓝色"
                      />
                    </div>
                  </div>

                  <div class="form-row">
                    <div class="form-group field-third">
                      <label class="form-label">性别</label>
                      <select v-model="formData.gender">
                        <option value="">请选择</option>
                        <option value="male">公</option>
                        <option value="female">母</option>
                      </select>
                    </div>
                    <div class="form-group field-third">
                      <label class="form-label">年龄</label>
                      <input
                        v-model="formData.age"
                        type="text"
                        placeholder="例如：2岁"
                      />
                    </div>
                    <div class="form-group field-third">
                      <label class="form-label">体重</label>
                      <input
                        v-model="formData.weight"
                        type="text"
                        placeholder="例如：5kg"
                      />
                    </div>
                  </div>

                  <div class="form-row">
                    <div class="form-group field-half">
                      <label class="form-label">悬赏金额 (元)</label>
                      <input
                        v-model.number="formData.reward"
                        type="number"
                        min="0"
                        placeholder="例如：2000"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="form-column right-column">
              <div class="form-section">
                <h3 class="section-title">
                  <MapPin class="section-icon" />
                  走失信息
                </h3>
                <div class="form-field-group">
                  <div class="form-group field-full">
                    <label class="form-label">走失地点 <span class="required">*</span></label>
                    <input
                      v-model="formData.lostLocation"
                      type="text"
                      placeholder="请输入详细的走失地点，例如：阳光小区3号楼北门超市门口"
                      :class="{ 'field-error': errors.lostLocation }"
                    />
                    <p v-if="errors.lostLocation" class="field-error-message">{{ errors.lostLocation }}</p>
                  </div>

                  <div class="form-row">
                    <div class="form-group field-half">
                      <label class="form-label">走失时间 <span class="required">*</span></label>
                      <input
                        v-model="formData.lostTime"
                        type="datetime-local"
                        :class="{ 'field-error': errors.lostTime }"
                      />
                      <p v-if="errors.lostTime" class="field-error-message">{{ errors.lostTime }}</p>
                    </div>
                  </div>

                  <div class="form-group field-full">
                    <label class="form-label">特征描述</label>
                    <textarea
                      v-model="formData.description"
                      placeholder="请详细描述宠物的特征，如：左后腿有一块伤疤、脖子上有蓝色项圈、性格比较怕生、见到人会摇尾巴等"
                      rows="5"
                    ></textarea>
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
                    <p class="form-hint">例如：金毛、短腿、异瞳、蓝色项圈等</p>
                  </div>
                </div>
              </div>

              <div class="form-section">
                <h3 class="section-title">
                  <Phone class="section-icon" />
                  联系方式
                </h3>
                <div class="form-field-group">
                  <div class="form-row">
                    <div class="form-group field-half">
                      <label class="form-label">联系人姓名 <span class="required">*</span></label>
                      <input
                        v-model="formData.contactName"
                        type="text"
                        placeholder="您的姓名或称呼"
                        :class="{ 'field-error': errors.contactName }"
                      />
                      <p v-if="errors.contactName" class="field-error-message">{{ errors.contactName }}</p>
                    </div>
                    <div class="form-group field-half">
                      <label class="form-label">联系电话 <span class="required">*</span></label>
                      <input
                        v-model="formData.contactPhone"
                        type="tel"
                        placeholder="请输入11位手机号"
                        :class="{ 'field-error': errors.contactPhone }"
                      />
                      <p v-if="errors.contactPhone" class="field-error-message">{{ errors.contactPhone }}</p>
                    </div>
                  </div>

                  <div class="form-group field-half">
                    <label class="form-label">微信号</label>
                    <input
                      v-model="formData.contactWechat"
                      type="text"
                      placeholder="您的微信号（可选）"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">
              取消
            </button>
            <button type="submit" class="btn btn-primary btn-lg" :disabled="submitting">
              <span v-if="submitting">发布中...</span>
              <span v-else>发布信息</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch, reactive } from 'vue'
import { usePetsStore } from '../store/petsStore'
import {
  PawPrint,
  X,
  Camera,
  Image,
  Info,
  MapPin,
  Phone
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

const submitting = ref(false)
const newFeature = ref('')
const photoInput = ref(null)

const errors = reactive({
  name: '',
  type: '',
  lostLocation: '',
  lostTime: '',
  contactName: '',
  contactPhone: ''
})

const defaultFormData = () => ({
  name: '',
  type: '',
  breed: '',
  color: '',
  gender: '',
  age: '',
  weight: '',
  photo: null,
  description: '',
  lostLocation: '',
  lostTime: dayjs().format('YYYY-MM-DDTHH:mm'),
  contactName: '',
  contactPhone: '',
  contactWechat: '',
  reward: 0,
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
  }
})

function clearErrors() {
  errors.name = ''
  errors.type = ''
  errors.lostLocation = ''
  errors.lostTime = ''
  errors.contactName = ''
  errors.contactPhone = ''
}

function validateForm() {
  clearErrors()
  let isValid = true

  if (!formData.value.name.trim()) {
    errors.name = '请输入宠物名字'
    isValid = false
  }

  if (!formData.value.type) {
    errors.type = '请选择宠物类型'
    isValid = false
  }

  if (!formData.value.lostLocation.trim()) {
    errors.lostLocation = '请输入走失地点'
    isValid = false
  }

  if (!formData.value.lostTime) {
    errors.lostTime = '请选择走失时间'
    isValid = false
  }

  if (!formData.value.contactName.trim()) {
    errors.contactName = '请输入联系人姓名'
    isValid = false
  }

  const phoneRegex = /^1[3-9]\d{9}$/
  if (!formData.value.contactPhone.trim()) {
    errors.contactPhone = '请输入联系电话'
    isValid = false
  } else if (!phoneRegex.test(formData.value.contactPhone.trim())) {
    errors.contactPhone = '请输入正确的11位手机号'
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
    if (!data.photo) {
      data.photo = null
    }
    if (data.reward === '' || data.reward == null) {
      data.reward = 0
    }

    petsStore.addPet(data)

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
  max-width: 1000px;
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
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.03) 0%, transparent 100%);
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
  overflow-x: hidden;
  padding: 0;
  display: flex;
  flex-direction: column;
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

.form-group.field-third {
  width: 33.333%;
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
  max-height: 180px;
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

@media (max-width: 900px) {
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

  .form-group.field-half,
  .form-group.field-third {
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
