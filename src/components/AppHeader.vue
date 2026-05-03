<template>
  <header class="app-header">
    <div class="header-content">
      <router-link to="/" class="logo">
        <PawPrint class="logo-icon" />
        <span class="logo-text">爱心寻宠</span>
        <span class="logo-subtitle">社区互助平台</span>
      </router-link>

      <nav class="nav-menu">
        <router-link to="/" class="nav-item" :class="{ active: $route.path === '/' }">
          <Home class="nav-icon" />
          <span>首页</span>
        </router-link>
        <router-link to="/clues" class="nav-item" :class="{ active: $route.path === '/clues' }">
          <Search class="nav-icon" />
          <span>目击线索</span>
        </router-link>
        <router-link to="/matches" class="nav-item" :class="{ active: $route.path === '/matches' }">
          <Sparkles class="nav-icon" />
          <span>疑似匹配</span>
        </router-link>
        <router-link to="/contacts" class="nav-item" :class="{ active: $route.path === '/contacts' }">
          <Phone class="nav-icon" />
          <span>联系记录</span>
        </router-link>
      </nav>

      <div class="header-actions">
        <button class="btn btn-primary" @click="openPublishModal = true">
          <Plus class="btn-icon" />
          发布走失
        </button>
        <button class="btn btn-outline" @click="openClueModal = true">
          <MapPin class="btn-icon" />
          提供线索
        </button>
      </div>

      <button class="mobile-menu-btn" @click="mobileMenuOpen = !mobileMenuOpen">
        <Menu v-if="!mobileMenuOpen" />
        <X v-else />
      </button>
    </div>

    <div v-if="mobileMenuOpen" class="mobile-menu">
      <nav class="mobile-nav">
        <router-link to="/" class="mobile-nav-item" @click="mobileMenuOpen = false">
          <Home class="nav-icon" />
          <span>首页</span>
        </router-link>
        <router-link to="/clues" class="mobile-nav-item" @click="mobileMenuOpen = false">
          <Search class="nav-icon" />
          <span>目击线索</span>
        </router-link>
        <router-link to="/matches" class="mobile-nav-item" @click="mobileMenuOpen = false">
          <Sparkles class="nav-icon" />
          <span>疑似匹配</span>
        </router-link>
        <router-link to="/contacts" class="mobile-nav-item" @click="mobileMenuOpen = false">
          <Phone class="nav-icon" />
          <span>联系记录</span>
        </router-link>
      </nav>
      <div class="mobile-actions">
        <button class="btn btn-primary btn-full" @click="openPublishModal = true; mobileMenuOpen = false">
          <Plus class="btn-icon" />
          发布走失
        </button>
        <button class="btn btn-outline btn-full" @click="openClueModal = true; mobileMenuOpen = false">
          <MapPin class="btn-icon" />
          提供线索
        </button>
      </div>
    </div>

    <PublishPetModal
      v-model:open="openPublishModal"
    />
    <PublishClueModal
      v-model:open="openClueModal"
    />
  </header>
</template>

<script setup>
import { ref } from 'vue'
import {
  PawPrint,
  Home,
  Search,
  Sparkles,
  Phone,
  Plus,
  MapPin,
  Menu,
  X
} from 'lucide-vue-next'
import PublishPetModal from './PublishPetModal.vue'
import PublishClueModal from './PublishClueModal.vue'

const openPublishModal = ref(false)
const openClueModal = ref(false)
const mobileMenuOpen = ref(false)
</script>

<style scoped>
.app-header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(236, 72, 153, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
}

.logo-icon {
  width: 2.5rem;
  height: 2.5rem;
  color: var(--primary-color);
  padding: 0.5rem;
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(244, 114, 182, 0.1) 100%);
  border-radius: var(--radius-lg);
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
}

.logo-subtitle {
  font-size: 0.75rem;
  color: var(--text-light);
  margin-left: 0.25rem;
}

.nav-menu {
  display: flex;
  gap: 0.5rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: 500;
  transition: all var(--transition-fast);
}

.nav-item:hover {
  color: var(--primary-color);
  background: rgba(236, 72, 153, 0.05);
}

.nav-item.active {
  color: var(--primary-color);
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(244, 114, 182, 0.05) 100%);
}

.nav-icon {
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

.mobile-menu-btn {
  display: none;
  padding: 0.5rem;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.mobile-menu {
  display: none;
  padding: 1rem;
  border-top: 1px solid var(--bg-tertiary);
  background: var(--bg-primary);
}

.mobile-nav {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 1rem;
}

.mobile-nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: 500;
}

.mobile-nav-item:hover {
  background: var(--bg-secondary);
}

.mobile-actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

@media (max-width: 1024px) {
  .nav-menu {
    display: none;
  }

  .header-actions {
    display: none;
  }

  .mobile-menu-btn {
    display: flex;
  }

  .mobile-menu {
    display: block;
  }
}

@media (max-width: 640px) {
  .logo-subtitle {
    display: none;
  }

  .header-content {
    padding: 0.875rem 1rem;
  }
}
</style>
