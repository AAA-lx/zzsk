<script setup lang="ts">
import type { ReservoirMenuNode } from "@/views/reservoirPlatform/config/menuData"
import MenuTreeNode from "./MenuTreeNode.vue"
import { ref, watch } from "vue"

defineOptions({ name: "PlatformSidebar" })

const props = defineProps<{
  moduleLabel: string
  menus: ReservoirMenuNode[]
}>()

const emit = defineEmits<{
  select: [menuId: string]
}>()

const activeMenu = ref("")

/** 切换模块时清空选中项，菜单保持默认折叠 */
watch(
  () => props.menus,
  () => {
    activeMenu.value = ""
  },
  { immediate: true }
)

function handleSelect(index: string) {
  activeMenu.value = index
  emit("select", index)
}
</script>

<template>
  <aside class="platform-sidebar">
    <div class="sidebar-header">
      <span class="sidebar-bar" />
      <span class="sidebar-title">{{ moduleLabel }}菜单</span>
    </div>

    <div v-if="menus.length === 0" class="sidebar-empty">
      <span>暂无菜单</span>
    </div>

    <el-scrollbar v-else class="sidebar-scroll">
      <el-menu
        :key="moduleLabel"
        class="platform-menu"
        :default-active="activeMenu"
        @select="handleSelect"
      >
        <MenuTreeNode v-for="item in menus" :key="item.id" :node="item" />
      </el-menu>
    </el-scrollbar>
  </aside>
</template>

<style scoped lang="scss">
.platform-sidebar {
  display: flex;
  flex-direction: column;
  width: 280px;
  background: linear-gradient(180deg, rgb(6 24 52 / 92%) 0%, rgb(4 16 36 / 88%) 100%);
  border-right: 1px solid rgb(0 180 255 / 28%);
  box-shadow: 4px 0 24px rgb(0 0 0 / 25%);
}

.sidebar-header {
  display: flex;
  gap: 10px;
  align-items: center;
  height: 48px;
  padding: 0 16px;
  border-bottom: 1px solid rgb(0 180 255 / 18%);
}

.sidebar-bar {
  width: 4px;
  height: 18px;
  background: linear-gradient(180deg, #00d4ff, #0077ff);
  border-radius: 2px;
  box-shadow: 0 0 8px rgb(0 180 255 / 60%);
}

.sidebar-title {
  font-size: 16px;
  font-weight: 600;
  color: #e8f4ff;
  letter-spacing: 1px;
}

.sidebar-empty {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: rgb(160 200 240 / 55%);
}

.sidebar-scroll {
  flex: 1;
  min-height: 0;
}

.platform-menu {
  padding: 8px 0;
  background: transparent;
  border-right: none;

  :deep(.el-menu) {
    background: transparent;
  }

  :deep(.el-menu-item),
  :deep(.el-sub-menu__title) {
    height: 42px;
    margin: 2px 8px;
    line-height: 42px;
    color: rgb(190 220 255 / 88%);
    background: transparent !important;
    border-radius: 4px;
  }

  :deep(.el-menu-item:hover),
  :deep(.el-sub-menu__title:hover) {
    color: #fff;
    background: rgb(0 120 255 / 15%) !important;
  }

  :deep(.el-menu-item.is-active) {
    color: #fff;
    background: linear-gradient(90deg, rgb(0 120 255 / 45%), rgb(0 80 200 / 20%)) !important;
    box-shadow: inset 3px 0 0 #00c8ff;
  }

  :deep(.el-sub-menu .el-menu-item) {
    min-width: auto;
    padding-left: 36px !important;
  }

  :deep(.el-sub-menu .el-sub-menu .el-menu-item) {
    padding-left: 52px !important;
  }

  :deep(.el-sub-menu .el-sub-menu .el-sub-menu__title) {
    padding-left: 36px !important;
  }

  :deep(.el-sub-menu__icon-arrow) {
    color: rgb(160 200 255 / 70%);
  }
}
</style>
