<script setup lang="ts">
import type { ReservoirMenuNode } from "@/views/reservoirPlatform/config/menuData"

defineOptions({ name: "MenuTreeNode" })

defineProps<{
  node: ReservoirMenuNode
}>()
</script>

<template>
  <el-sub-menu v-if="node.children?.length" :index="node.id">
    <template #title>
      <span class="menu-label">{{ node.label }}</span>
    </template>
    <MenuTreeNode v-for="child in node.children" :key="child.id" :node="child" />
  </el-sub-menu>
  <el-menu-item v-else :index="node.id">
    <span class="menu-label">{{ node.label }}</span>
  </el-menu-item>
</template>

<style scoped lang="scss">
.menu-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
