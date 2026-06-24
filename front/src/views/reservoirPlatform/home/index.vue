<script setup lang="ts">
import PlatformHeader from "./components/PlatformHeader.vue"
import PlatformSidebar from "./components/PlatformSidebar.vue"
import {
  getMenusByModule,
  reservoirModules,
  type ReservoirModuleKey
} from "@/views/reservoirPlatform/config/menuData"
import { PLATFORM_MENU_PAGE_MAP } from "@/views/reservoirPlatform/config/menuPageMap"
import { computed, ref, shallowRef, watch, type Component } from "vue"

defineOptions({ name: "ReservoirPlatformHome" })

const activeModule = ref<ReservoirModuleKey>("siQuan")
const activeMenuId = ref("")
const activePageComponent = shallowRef<Component | null>(null)

const activeModuleConfig = computed(
  () => reservoirModules.find(item => item.key === activeModule.value) ?? reservoirModules[0]
)

const currentMenus = computed(() => getMenusByModule(activeModule.value))

const showPlaceholder = computed(() => !activePageComponent.value)

function handleModuleChange(key: ReservoirModuleKey) {
  activeModule.value = key
  activeMenuId.value = ""
  activePageComponent.value = null
}

/** 左侧菜单选中：有映射则加载业务页，否则显示占位 */
async function handleMenuSelect(menuId: string) {
  activeMenuId.value = menuId
  const loader = PLATFORM_MENU_PAGE_MAP[menuId]
  if (loader) {
    const mod = (await loader()) as { default: Component }
    activePageComponent.value = mod.default
  } else {
    activePageComponent.value = null
  }
}

watch(activeModule, () => {
  activeMenuId.value = ""
  activePageComponent.value = null
})
</script>

<template>
  <div class="reservoir-platform-home">
    <PlatformHeader :active-module="activeModule" @change="handleModuleChange" />

    <div class="platform-body">
      <PlatformSidebar
        :module-label="activeModuleConfig.label"
        :menus="currentMenus"
        @select="handleMenuSelect"
      />

      <main class="platform-main">
        <div class="main-bg" />
        <component :is="activePageComponent" v-if="activePageComponent" class="platform-page-host" />
        <div v-else-if="showPlaceholder" class="main-overlay">
          <div class="main-hint">
            <p class="hint-title">{{ activeModuleConfig.label }} · 数字孪生视图</p>
            <p class="hint-desc">请从左侧菜单选择功能模块</p>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped lang="scss">
.reservoir-platform-home {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #061428;
}

.platform-body {
  display: flex;
  flex: 1;
  min-height: 0;
}

.platform-main {
  position: relative;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.platform-page-host {
  position: relative;
  z-index: 2;
  height: 100%;
}

.main-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 40%, rgb(0 80 160 / 25%) 0%, transparent 60%),
    radial-gradient(ellipse at 20% 80%, rgb(0 120 200 / 12%) 0%, transparent 50%),
    linear-gradient(180deg, #0a1e3d 0%, #061428 50%, #040e1f 100%);

  &::before {
    position: absolute;
    inset: 0;
    content: "";
    background-image:
      linear-gradient(rgb(0 180 255 / 4%) 1px, transparent 1px),
      linear-gradient(90deg, rgb(0 180 255 / 4%) 1px, transparent 1px);
    background-size: 48px 48px;
    opacity: 0.6;
  }
}

.main-overlay {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.main-hint {
  padding: 32px 48px;
  text-align: center;
  background: rgb(6 24 52 / 55%);
  border: 1px solid rgb(0 180 255 / 25%);
  border-radius: 8px;
  box-shadow: 0 8px 32px rgb(0 0 0 / 30%);
  backdrop-filter: blur(4px);
}

.hint-title {
  margin: 0 0 12px;
  font-size: 22px;
  font-weight: 600;
  color: #e8f4ff;
  letter-spacing: 2px;
}

.hint-desc {
  margin: 0;
  font-size: 14px;
  color: rgb(180 210 240 / 70%);
}
</style>
