<template>
  <div class="layout-container">
    <!-- 侧边栏 -->
    <aside class="sidebar" :class="{ 'sidebar-collapsed': isCollapsed }">
      <div class="sidebar-header">
        <div class="logo">
          <img src="/logo.png" alt="logo" class="logo-img" v-if="!isCollapsed">
          <span class="logo-text" v-if="!isCollapsed">首创城发数据平台</span>
          <span class="logo-text-short" v-else>城发</span>
        </div>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="sidebar-menu"
        :collapse="isCollapsed"
        background-color="var(--color-sidebar-bg)"
        text-color="var(--color-sidebar-text)"
        active-text-color="var(--color-sidebar-active)"
        :router="true"
      >
        <el-menu-item index="/dashboard">
          <i class="el-icon-s-home"></i>
          <span slot="title">数据看板</span>
        </el-menu-item>
        <el-menu-item index="/organization">
          <i class="el-icon-office-building"></i>
          <span slot="title">组织管理</span>
        </el-menu-item>
        <el-menu-item index="/person">
          <i class="el-icon-user"></i>
          <span slot="title">人员管理</span>
        </el-menu-item>
        <el-menu-item index="/sync-task">
          <i class="el-icon-refresh"></i>
          <span slot="title">同步任务</span>
        </el-menu-item>
        <el-menu-item index="/downstream-system">
          <i class="el-icon-s-platform"></i>
          <span slot="title">下游系统管理</span>
        </el-menu-item>
        <el-menu-item index="/monitoring">
          <i class="el-icon-s-data"></i>
          <span slot="title">监控大屏</span>
        </el-menu-item>
        <el-menu-item index="/permission">
          <i class="el-icon-s-check"></i>
          <span slot="title">权限管理</span>
        </el-menu-item>
        <el-menu-item index="/data-receive">
          <i class="el-icon-connection"></i>
          <span slot="title">数据接收配置</span>
        </el-menu-item>
        <el-menu-item index="/settings">
          <i class="el-icon-setting"></i>
          <span slot="title">系统设置</span>
        </el-menu-item>
      </el-menu>
    </aside>

    <!-- 主内容区 -->
    <div class="main-container">
      <!-- 顶部导航 -->
      <header class="topbar">
        <div class="topbar-left">
          <i class="el-icon-s-fold collapse-btn" @click="toggleSidebar"></i>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="topbar-right">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <i class="el-icon-user-solid"></i>
              <span>管理员</span>
              <i class="el-icon-arrow-down"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
              <el-dropdown-item command="settings">系统设置</el-dropdown-item>
              <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </header>

      <!-- 页面内容 -->
      <main class="content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Layout',
  data() {
    return {
      isCollapsed: false
    }
  },
  computed: {
    activeMenu() {
      return this.$route.path
    },
    currentTitle() {
      return this.$route.meta.title || ''
    }
  },
  methods: {
    toggleSidebar() {
      this.isCollapsed = !this.isCollapsed
    },
    handleCommand(command) {
      if (command === 'logout') {
        this.$message.success('已退出登录')
        this.$router.push('/login')
      } else if (command === 'profile') {
        this.$router.push('/profile')
      } else if (command === 'settings') {
        this.$router.push('/settings')
      }
    }
  }
}
</script>

<style scoped>
.layout-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 220px;
  background-color: var(--color-sidebar-bg);
  transition: width 0.3s;
  display: flex;
  flex-direction: column;
}

.sidebar-collapsed {
  width: 64px;
}

.sidebar-header {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 var(--spacing-md);
  background-color: var(--color-primary);
}

.logo {
  display: flex;
  align-items: center;
  color: var(--color-white);
}

.logo-img {
  width: 32px;
  height: 32px;
  margin-right: 8px;
  object-fit: contain;
}

.logo-text {
  font-size: 16px;
  font-weight: bold;
  white-space: nowrap;
  color: #fff;
}

.logo-text-short {
  font-size: 14px;
  font-weight: bold;
  color: #fff;
}

.sidebar-menu {
  border-right: none;
  flex: 1;
  overflow-y: auto;
}

.sidebar-menu:not(.el-menu--collapse) {
  width: 220px;
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.topbar {
  height: 60px;
  background-color: var(--color-background);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--spacing-lg);
}

.topbar-left {
  display: flex;
  align-items: center;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  margin-right: var(--spacing-md);
  color: var(--color-text-secondary);
}

.collapse-btn:hover {
  color: var(--color-primary);
}

.topbar-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
}

.user-info:hover {
  background-color: var(--color-background-gray);
}

.content {
  flex: 1;
  padding: var(--spacing-lg);
  overflow-y: auto;
  background-color: var(--color-background-gray);
}
</style>
