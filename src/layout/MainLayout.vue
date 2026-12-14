<template>
  <div class="layout-box page-fade">
    <!-- 角落装饰 -->
    <div class="page-decoration"></div>

    <!-- 左侧侧边栏 -->
    <div class="left-aside">
      <div class="system-title">标书生成系统</div>
      <el-menu
        default-active="/dashboard"
        class="menu-list"
        background-color="#165DFF"
        text-color="#fff"
        active-text-color="#fff"
        router
      >
        <el-menu-item index="/dashboard">首页（工作区大盘）</el-menu-item>
        <el-menu-item index="/rfp">RFP智能解析</el-menu-item>
        <el-menu-item index="/bid/create">标书制作</el-menu-item>
        <el-submenu index="/asset">
          <template #title>资产库管理</template>
          <el-menu-item index="/asset/qualification">企业资质库</el-menu-item>
          <el-menu-item index="/asset/performance">历史业绩库</el-menu-item>
          <el-menu-item index="/asset/certificate">人员证书库</el-menu-item>
        </el-submenu>
        <el-menu-item index="/setting">系统设置</el-menu-item>
      </el-menu>
    </div>

    <!-- 右侧整体区域 -->
    <div class="right-main">
      <!-- 顶部导航：工作区切换 -->
      <div class="top-header">
        <span>当前工作区：默认工作区</span>
        <div>
          <el-button size="small" type="text">欢迎</el-button>
          <el-button size="small" type="danger">退出登录</el-button>
        </div>
      </div>
      <!-- 主内容区域 -->
      <div class="main-content">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup></script>

<style scoped>
.layout-box { display: flex; width: 100vw; height: 100vh; overflow: hidden; }
.left-aside { width: 220px; background: linear-gradient(180deg, #165DFF, #0F4CD0); color: #fff; }
.system-title { height: 60px; line-height: 60px; text-align: center; font-size: 18px; font-weight: bold; border-bottom: 1px solid rgba(255,255,255,0.15); }
.menu-list { border-right: none; }
.right-main { flex: 1; display: flex; flex-direction: column; }
.top-header { height: 60px; line-height: 60px; background: #fff; padding: 0 20px; display: flex; justify-content: space-between; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
.main-content { flex: 1; padding: 20px; overflow: auto; }
</style>