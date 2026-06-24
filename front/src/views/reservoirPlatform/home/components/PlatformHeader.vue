<script setup lang="ts">
import type { ReservoirModuleKey } from "@/views/reservoirPlatform/config/menuData"
import { reservoirModules } from "@/views/reservoirPlatform/config/menuData"
import { computed, onBeforeUnmount, onMounted, ref } from "vue"

defineOptions({ name: "PlatformHeader" })

const props = defineProps<{
  activeModule: ReservoirModuleKey
}>()

const emit = defineEmits<{
  change: [key: ReservoirModuleKey]
}>()

const nowText = ref("")
let timer: ReturnType<typeof setInterval> | null = null

const leftModules = computed(() => reservoirModules.slice(0, 2))
const rightModules = computed(() => reservoirModules.slice(2, 4))

/** 格式化顶部日期时间 */
function formatNow() {
  const now = new Date()
  const weekNames = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"]
  const pad = (n: number) => String(n).padStart(2, "0")
  nowText.value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())} ${weekNames[now.getDay()]}`
}

onMounted(() => {
  formatNow()
  timer = setInterval(formatNow, 60_000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <header class="platform-header">
    <div class="header-side header-left">
      <span class="datetime">{{ nowText }}</span>
    </div>

    <div class="header-center">
      <div class="nav-group nav-group-left">
        <button
          v-for="item in leftModules"
          :key="item.key"
          type="button"
          :class="['nav-btn', { active: props.activeModule === item.key }]"
          @click="emit('change', item.key)"
        >
          {{ item.label }}
        </button>
      </div>

      <div class="title-wrap">
        <span class="title-deco title-deco-left" />
        <h1 class="platform-title">郑州水库数字孪生平台</h1>
        <span class="title-deco title-deco-right" />
      </div>

      <div class="nav-group nav-group-right">
        <button
          v-for="item in rightModules"
          :key="item.key"
          type="button"
          :class="['nav-btn', { active: props.activeModule === item.key }]"
          @click="emit('change', item.key)"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <div class="header-side header-right">
      <span class="weather">晴 18-24°C</span>
    </div>
  </header>
</template>

<style scoped lang="scss">
.platform-header {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 72px;
  padding: 0 24px;
  background: linear-gradient(180deg, rgb(8 28 58 / 95%) 0%, rgb(6 20 44 / 85%) 100%);
  border-bottom: 1px solid rgb(0 180 255 / 35%);
  box-shadow: 0 4px 24px rgb(0 0 0 / 35%);
}

.header-side {
  flex: 0 0 200px;
  font-size: 14px;
  color: rgb(180 220 255 / 90%);
}

.header-right {
  text-align: right;
}

.header-center {
  display: flex;
  flex: 1;
  gap: 20px;
  align-items: center;
  justify-content: center;
  min-width: 0;
}

.nav-group {
  display: flex;
  gap: 12px;
}

.nav-btn {
  min-width: 88px;
  height: 36px;
  padding: 0 20px;
  font-size: 16px;
  font-weight: 600;
  color: #d8ecff;
  cursor: pointer;
  background: linear-gradient(180deg, rgb(0 80 160 / 20%) 0%, rgb(0 40 90 / 15%) 100%);
  border: 1px solid rgb(0 180 255 / 45%);
  border-radius: 4px;
  box-shadow: inset 0 0 12px rgb(0 120 255 / 8%);
  transition: all 0.25s ease;

  &:hover {
    color: #fff;
    border-color: rgb(0 200 255 / 70%);
    box-shadow: 0 0 12px rgb(0 160 255 / 25%);
  }

  &.active {
    color: #fff;
    background: linear-gradient(180deg, #0088ff 0%, #0055cc 100%);
    border-color: #00c8ff;
    box-shadow:
      0 0 16px rgb(0 160 255 / 55%),
      inset 0 1px 0 rgb(255 255 255 / 25%);
  }
}

.title-wrap {
  display: flex;
  gap: 16px;
  align-items: center;
  min-width: 0;
}

.platform-title {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 4px;
  white-space: nowrap;
  text-shadow: 0 0 20px rgb(0 160 255 / 60%);
}

.title-deco {
  flex: 1;
  min-width: 60px;
  max-width: 120px;
  height: 2px;
  background: linear-gradient(90deg, transparent, #00b4ff, transparent);
  opacity: 0.8;
}

.title-deco-left {
  background: linear-gradient(90deg, transparent, #00b4ff);
}

.title-deco-right {
  background: linear-gradient(90deg, #00b4ff, transparent);
}
</style>
