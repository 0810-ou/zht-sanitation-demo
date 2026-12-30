<template>
  <div class="layout">
    <aside class="side">
      <div class="brand">
        <div class="logo">兆</div>
        <div>
          <div class="brand-name">兆禾田智慧环卫</div>
          <div class="brand-sub">综合运营工作台</div>
        </div>
      </div>
      <nav>
        <router-link v-for="m in menus" :key="m.path" :to="m.path" class="nav-item" active-class="active">
          <el-icon><component :is="m.icon" /></el-icon>
          <span>{{ m.title }}</span>
        </router-link>
      </nav>
      <div class="side-foot">
        <div class="biz-title">业务板块</div>
        <div class="biz">
          <span v-for="b in biz" :key="b">{{ b }}</span>
        </div>
      </div>
    </aside>
    <div class="main">
      <header class="top">
        <div class="crumb">
          <span class="muted">兆禾田环境科技</span>
          <span class="sep">/</span>
          <b>{{ route.meta.title }}</b>
        </div>
        <div class="top-right">
          <el-tag type="warning" effect="dark" round>演示版 · 模拟数据</el-tag>
          <span class="clock">{{ now }}</span>
          <el-badge :value="3" class="bell"><el-icon :size="18"><Bell /></el-icon></el-badge>
          <div class="user"><el-avatar :size="30" style="background:#0f9d6e">管</el-avatar><span>运营管理员</span></div>
        </div>
      </header>
      <main class="content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import * as Icons from '@element-plus/icons-vue'
import { menus } from './router'
const route = useRoute()
const biz = ['市政环卫', '清洁保洁', '园林绿化', '劳务派遣', '物业管理', '机器人租售']
const now = ref('')
let t
const tick = () => (now.value = new Date().toLocaleString('zh-CN', { hour12: false }))
onMounted(() => { tick(); t = setInterval(tick, 1000) })
onUnmounted(() => clearInterval(t))
void Icons
</script>
