<template>
  <footer class="app-footer">
    <div class="footer-content">
      <div class="footer-left">
        <div class="footer-brand">
          <span class="footer-logo">📚</span>
          <span class="footer-name">LearningSpace</span>
        </div>
        <p class="footer-desc">记录学习，分享知识，建立你的个人学习空间</p>
      </div>
      <div class="footer-right">
        <p class="copyright">&copy; {{ currentYear }} LearningSpace. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const currentYear = new Date().getFullYear()
</script>

<style scoped>
.app-footer {
  background: var(--footer-bg);
  color: var(--text-muted);
  padding: 32px 0;
  margin-top: 60px;
}

.footer-content {
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-left {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 8px;
}

.footer-logo {
  font-size: 20px;
}

.footer-name {
  font-size: 16px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

.footer-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.4);
}

.copyright {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.3);
}

@media (max-width: 768px) {
  .footer-content {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }

  .footer-left {
    align-items: center;
  }
}
</style>
