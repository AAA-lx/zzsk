import { defineStore } from "pinia"
import { store } from "@/store"
import { cacheType } from "./types"
import { constantMenus } from "@/router"
import { ascending, filterTree, filterNoPermissionTree } from "@/router/utils"

export const usePermissionStore = defineStore({
  id: "pure-permission",
  state: () => ({
    // 静态路由生成的菜单
    constantMenus,
    // 整体路由生成的菜单（静态、动态）
    wholeMenus: [],
    // 缓存页面keepAlive
    cachePageList: []
  }),
  actions: {
    /** 组装整体路由生成的菜单 */
    handleWholeMenus(routes: any[]) {
      this.wholeMenus = filterTree(
        ascending(this.constantMenus.concat(filterNoPermissionTree(routes)))
      )
      console.log(this.wholeMenus, "wholeMenus")
    },
    cacheOperate({ mode, name }: cacheType) {
      const delIndex = this.cachePageList.findIndex(v => v === name)
      switch (mode) {
        case "refresh":
          this.cachePageList = this.cachePageList.filter(v => v !== name)
          break
        case "add":
          if (!this.cachePageList.includes(name)) {
            this.cachePageList.push(name)
          }
          break
        case "delete":
          delIndex !== -1 && this.cachePageList.splice(delIndex, 1)
          break
        case "clear":
          this.cachePageList = []
          break
      }
    },
    /** 清空缓存页面 */
    clearAllCachePage() {
      this.wholeMenus = []
      this.cachePageList = []
    }
  }
})

export function usePermissionStoreHook() {
  return usePermissionStore(store)
}
