<template>
  <el-container class="layout-container">
    <el-aside :width="isCollapse ? '64px' : '260px'" class="aside-menu">
      <div class="logo">
        <el-icon :size="24" color="#fff"><CircleCheckFilled /></el-icon>
        <span v-show="!isCollapse" class="logo-text">DataSpace</span>
      </div>
      <el-menu
        :default-active="activePath"
        :collapse="isCollapse"
        router
        class="el-menu-vertical"
        background-color="transparent"
        text-color="rgba(255,255,255,0.7)"
        active-text-color="#fff"
      >
        <el-menu-item index="/dashboard">
          <el-icon><Grid /></el-icon>
          <span>控制台概览</span>
        </el-menu-item>
        <el-menu-item index="/market">
          <el-icon><Shop /></el-icon>
          <span>数据市场</span>
        </el-menu-item>
        <el-menu-item index="/assets">
          <el-icon><FolderOpened /></el-icon>
          <span>资产仓库</span>
        </el-menu-item>
        <el-menu-item index="/orders">
          <el-icon><DocumentCopy /></el-icon>
          <span>交易订单</span>
        </el-menu-item>
        <el-menu-item index="/evidence">
          <el-icon><Checked /></el-icon>
          <span>区块链存证</span>
        </el-menu-item>
        <el-menu-item index="/projects">
          <el-icon><Collection /></el-icon>
          <span>科研项目</span>
        </el-menu-item>
        <div class="menu-divider"></div>
        <el-menu-item v-if="isAdmin" index="/system">
          <el-icon><Management /></el-icon>
          <span>系统管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container class="main-container">
      <el-header class="header">
        <div class="header-left">
          <el-button link @click="isCollapse = !isCollapse">
            <el-icon :size="20"><Expand v-if="isCollapse"/><Fold v-else/></el-icon>
          </el-button>
          <span class="page-title">{{ route.meta.title }}</span>
        </div>
        <div class="header-right">
          <el-space :size="20">
            <el-badge :value="3" class="notice-badge">
              <el-icon :size="20"><Bell /></el-icon>
            </el-badge>
            <el-dropdown @command="handleCommand">
              <div class="user-profile">
                <el-avatar :size="32" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" />
                <span class="user-name">{{ userStore.userInfo?.userName || '管理员' }}</span>
                <el-icon><ArrowDown /></el-icon>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">
                    <el-icon><User /></el-icon>个人中心
                  </el-dropdown-item>
                  <el-dropdown-item command="logout" divided>
                    <el-icon><SwitchButton /></el-icon>安全退出
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </el-space>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUserStore } from '../store/user';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const isCollapse = ref(false);

const activePath = computed(() => route.path);
const isAdmin = computed(() => userStore.roles.includes('ADMIN'));

const handleCommand = (command: string) => {
  if (command === 'logout') {
    userStore.logout().then(() => {
      router.push('/login');
    });
  } else if (command === 'profile') {
    router.push('/profile');
  }
};
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.aside-menu {
  background-color: var(--sidebar-bg);
  transition: width 0.3s;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.logo {
  height: 64px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(0,0,0,0.1);
}

.logo-text {
  color: #fff;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.el-menu-vertical {
  border-right: none;
  flex: 1;
  padding: 12px 0;
}

.el-menu-item {
  height: 50px;
  line-height: 50px;
  margin: 4px 12px;
  border-radius: 8px;
}

.el-menu-item.is-active {
  background-color: var(--primary-color) !important;
  color: #fff !important;
}

.menu-divider {
  height: 1px;
  background: rgba(255,255,255,0.1);
  margin: 16px 20px;
}

.header {
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  border-bottom: 1px solid #e2e8f0;
  height: 64px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background 0.2s;
}

.user-profile:hover {
  background: #f1f5f9;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
}

.notice-badge {
  cursor: pointer;
  color: #64748b;
}

.main-content {
  background-color: #f8fafc;
  padding: 24px;
}

/* Page Transitions */
.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.3s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
