<template>
  <footer class="app-footer">
    <div class="footer-content">
      <div class="footer-brand">
        <div class="brand-header">
          <PawPrint class="brand-icon" />
          <span class="brand-text">爱心寻宠</span>
        </div>
        <p class="brand-description">
          一个温暖的社区互助平台，帮助走失的毛孩子回家。
          每一条线索都是一份希望，每一次分享都是一份爱心。
        </p>
        <div class="brand-stats">
          <div class="stat-item">
            <span class="stat-number">{{ petsStore.missingPets.length }}</span>
            <span class="stat-label">正在寻找</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-number">{{ petsStore.foundPets.length }}</span>
            <span class="stat-label">已回家</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-number">{{ cluesStore.validClues.length }}</span>
            <span class="stat-label">有效线索</span>
          </div>
        </div>
      </div>

      <div class="footer-links">
        <div class="links-section">
          <h4 class="links-title">快速导航</h4>
          <nav class="links-list">
            <router-link to="/" class="link-item">
              <Home class="link-icon" />
              首页
            </router-link>
            <router-link to="/clues" class="link-item">
              <MapPin class="link-icon" />
              目击线索
            </router-link>
            <router-link to="/matches" class="link-item">
              <Sparkles class="link-icon" />
              疑似匹配
            </router-link>
            <router-link to="/contacts" class="link-item">
              <Phone class="link-icon" />
              联系记录
            </router-link>
          </nav>
        </div>

        <div class="links-section">
          <h4 class="links-title">温馨提示</h4>
          <ul class="tips-list">
            <li class="tip-item">
              <Heart class="tip-icon" />
              发现流浪动物请先确认是否走失
            </li>
            <li class="tip-item">
              <Heart class="tip-icon" />
              提供线索时请描述详细特征
            </li>
            <li class="tip-item">
              <Heart class="tip-icon" />
              联系时注意保护个人隐私
            </li>
            <li class="tip-item">
              <Heart class="tip-icon" />
              善待每一个小生命
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="bottom-content">
        <p class="copyright">
          <Heart class="copyright-icon" />
          用爱守护每一个毛孩子
        </p>
        <p class="disclaimer">
          本平台仅供信息发布，请自行核实信息真实性
        </p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { usePetsStore } from '../store/petsStore'
import { useCluesStore } from '../store/cluesStore'
import {
  PawPrint,
  Home,
  MapPin,
  Sparkles,
  Phone,
  Heart
} from 'lucide-vue-next'

const petsStore = usePetsStore()
const cluesStore = useCluesStore()
</script>

<style scoped>
.app-footer {
  background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
  color: rgba(255, 255, 255, 0.8);
  margin-top: auto;
}

.footer-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 3rem;
}

.footer-brand {
  max-width: 500px;
}

.brand-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.brand-icon {
  width: 2.25rem;
  height: 2.25rem;
  color: var(--primary-light);
  padding: 0.375rem;
  background: rgba(236, 72, 153, 0.2);
  border-radius: var(--radius-lg);
}

.brand-text {
  font-size: 1.25rem;
  font-weight: 700;
  color: white;
}

.brand-description {
  font-size: 0.875rem;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 1.5rem;
}

.brand-stats {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-lg);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  flex: 1;
}

.stat-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary-light);
}

.stat-label {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.6);
}

.stat-divider {
  width: 1px;
  height: 2rem;
  background: rgba(255, 255, 255, 0.1);
}

.footer-links {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.links-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.links-title {
  font-size: 1rem;
  font-weight: 600;
  color: white;
  margin: 0;
}

.links-list {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.link-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  font-size: 0.875rem;
  transition: color var(--transition-fast);
}

.link-item:hover {
  color: var(--primary-light);
}

.link-icon {
  width: 1rem;
  height: 1rem;
}

.tips-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.tip-item {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 0.8125rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.7);
}

.tip-icon {
  width: 0.875rem;
  height: 0.875rem;
  color: var(--primary-light);
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.bottom-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.copyright {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.copyright-icon {
  width: 0.875rem;
  height: 0.875rem;
  color: var(--primary-light);
}

.disclaimer {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
}

@media (max-width: 1024px) {
  .footer-content {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .footer-brand {
    max-width: none;
  }

  .footer-links {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 640px) {
  .footer-content {
    padding: 2rem 1rem;
  }

  .footer-links {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .brand-stats {
    flex-direction: column;
    gap: 0.75rem;
  }

  .stat-divider {
    width: 2rem;
    height: 1px;
  }

  .bottom-content {
    text-align: center;
    padding: 1rem;
  }
}
</style>
