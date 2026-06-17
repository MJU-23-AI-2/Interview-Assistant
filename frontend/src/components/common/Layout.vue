<script setup lang="ts">
import { useRoute, RouterLink, RouterView } from 'vue-router'

const route = useRoute()

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="glass sticky top-0 z-50 border-b border-white/20 shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-14 sm:h-16">
          <RouterLink to="/" class="flex items-center space-x-2.5 group">
            <div class="w-9 h-9 rounded-xl gradient-indigo flex items-center justify-center shadow-md shadow-indigo-200">
              <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <div>
              <h1 class="text-lg font-bold gradient-text leading-tight">言之有物</h1>
              <p class="text-[10px] text-gray-400 leading-tight hidden sm:block">AI 语音分析平台</p>
            </div>
          </RouterLink>
          <nav class="flex items-center space-x-1">
            <RouterLink to="/" :class="['flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200', isActive('/') ? 'text-indigo-600 bg-indigo-50 shadow-sm' : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50/80']">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" /></svg>
              <span>首页</span>
            </RouterLink>
            <RouterLink to="/record/speech" :class="['flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200', isActive('/record/speech') ? 'text-indigo-600 bg-indigo-50 shadow-sm' : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50/80']">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" /></svg>
              <span>演讲练习</span>
            </RouterLink>
            <RouterLink to="/record/interview" :class="['flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200', isActive('/record/interview') ? 'text-indigo-600 bg-indigo-50 shadow-sm' : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50/80']">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
              <span>面试模拟</span>
            </RouterLink>
          </nav>
        </div>
      </div>
    </header>

    <main class="flex-1"><RouterView /></main>

    <footer class="bg-white border-t border-gray-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="grid sm:grid-cols-3 gap-8 mb-8">
          <div>
            <div class="flex items-center space-x-2 mb-3">
              <div class="w-8 h-8 rounded-lg gradient-indigo flex items-center justify-center">
                <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
              </div>
              <span class="font-bold text-gray-900">言之有物</span>
            </div>
            <p class="text-sm text-gray-500">AI 驱动的演讲与面试语音纠偏平台</p>
          </div>
          <div>
            <h4 class="font-semibold text-gray-900 mb-3">技术栈</h4>
            <ul class="space-y-1.5 text-sm text-gray-500">
              <li>MIMO V2.5 语音识别</li><li>Librosa 声学分析</li><li>Jieba 中文分词</li><li>FastAPI + Vue 3</li>
            </ul>
          </div>
          <div>
            <h4 class="font-semibold text-gray-900 mb-3">快速开始</h4>
            <ul class="space-y-1.5 text-sm text-gray-500">
              <li><RouterLink to="/record/speech" class="hover:text-indigo-600 transition-colors">演讲练习</RouterLink></li>
              <li><RouterLink to="/record/interview" class="hover:text-indigo-600 transition-colors">面试模拟</RouterLink></li>
            </ul>
          </div>
        </div>
        <div class="border-t border-gray-100 pt-6 text-center text-sm text-gray-400">© 2026 言之有物 · AI 演讲与面试语音纠偏平台</div>
      </div>
    </footer>
  </div>
</template>
