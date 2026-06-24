<script setup lang="ts">
import Logo from "./logo.vue"
import { useRoute } from "vue-router"
import { emitter } from "@/utils/mitt"
import SidebarItem from "./sidebarItem.vue"
import leftCollapse from "./leftCollapse.vue"
import { useNav } from "@/layout/hooks/useNav"
import { responsiveStorageNameSpace } from "@/config"
import { storageLocal, isAllEmpty } from "@pureadmin/utils"
import { findRouteByPath, getParentPaths } from "@/router/utils"
import { usePermissionStoreHook } from "@/store/modules/permission"
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue"
import router from "@/router"

const route = useRoute()
const showLogo = ref(
  storageLocal().getItem<StorageConfigs>(`${responsiveStorageNameSpace()}configure`)?.showLogo ??
    true
)

const { device, pureApp, isCollapse, menuSelect, toggleSideBar } = useNav()

const subMenuData = ref([])

const menuData = computed(() => {
  return pureApp.layout === "mix" && device.value !== "mobile"
    ? subMenuData.value
    : usePermissionStoreHook().wholeMenus
})

const loading = computed(() =>
  pureApp.layout === "mix" ? false : menuData.value.length === 0 ? true : false
)

const defaultActive = computed(() =>
  !isAllEmpty(route.meta?.activePath) ? route.meta.activePath : route.path
)

function getSubMenuData() {
  let path = ""
  path = defaultActive.value
  subMenuData.value = []
  // path的上级路由组成的数组
  const parentPathArr = getParentPaths(path, usePermissionStoreHook().wholeMenus)
  // 当前路由的父级路由信息
  const parenetRoute = findRouteByPath(
    parentPathArr[0] || path,
    usePermissionStoreHook().wholeMenus
  )
  if (!parenetRoute?.children) return
  subMenuData.value = parenetRoute?.children
}

watch(
  () => [route.path, usePermissionStoreHook().wholeMenus],
  () => {
    if (route.path.includes("/redirect")) return
    getSubMenuData()
    menuSelect(route.path)
  }
)

onMounted(() => {
  getSubMenuData()

  emitter.on("logoChange", key => {
    showLogo.value = key
  })
  emitter.on("mixHeaderMenuSelect", key => {
    // 查找对应 `path` 的路由信息
    const parenetRoute = findRouteByPath(key, usePermissionStoreHook().wholeMenus)
    if (!parenetRoute?.children) {
      router.push(parenetRoute.path)
    }
    subMenuData.value = parenetRoute?.children
    if (parenetRoute.redirect && !defaultActive.value.startsWith(key)) {
      router.push(parenetRoute.redirect)
    }
  })
})

onBeforeUnmount(() => {
  // 解绑`logoChange`公共事件，防止多次触发
  emitter.off("logoChange")
  emitter.off("mixHeaderMenuSelect")
})

const handleOpen = (key: string, keyPath: string[]) => {
  // 当前路由的父级路由信息
  const parenetRoute = findRouteByPath(key, usePermissionStoreHook().wholeMenus)
  if (parenetRoute.redirect && !defaultActive.value.startsWith(key)) {
    router.push(parenetRoute.redirect)
  }
}
</script>

<template>
  <div v-loading="loading" :class="['sidebar-container', showLogo ? 'has-logo' : '']">
    <Logo v-if="showLogo" :collapse="isCollapse" />
    <el-scrollbar wrap-class="scrollbar-wrapper" :class="[device === 'mobile' ? 'mobile' : 'pc']">
      <el-menu
        router
        unique-opened
        mode="vertical"
        class="outer-most select-none"
        :collapse="isCollapse"
        :default-active="defaultActive"
        :collapse-transition="false"
        @open="handleOpen"
      >
        <sidebar-item
          v-for="routes in menuData"
          :key="routes.path"
          :item="routes"
          :base-path="routes.path"
          class="outer-most select-none"
        />
      </el-menu>
    </el-scrollbar>
    <leftCollapse
      v-if="device !== 'mobile'"
      :is-active="pureApp.sidebar.opened"
      @toggleClick="toggleSideBar"
    />
  </div>
</template>

<style scoped>
:deep(.el-loading-mask) {
  opacity: 0.45;
}
</style>
