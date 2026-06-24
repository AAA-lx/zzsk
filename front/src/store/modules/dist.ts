import { defineStore } from "pinia"
import { shallowReactive } from "vue"
import { DictReq, getDistByType, OptionsResult } from "@/api-sub/system/dictionary"

const useDistStore = defineStore("dist", () => {
  const dist: { [key: string]: OptionsResult[] } = shallowReactive({})

  async function getDictType(type: DictReq): Promise<OptionsResult[]> {
    // 已经保存过这个字典数据则直接返回
    if (!dist[type.typeCode]) {
      dist[type.typeCode] = await getDistByType(type)
    }
    return dist[type.typeCode]
  }

  // 修改、编辑、删除字典条目时主动刷新字典项
  function refreshDict(type: DictReq): void {
    getDistByType(type).then(res => {
      dist[type.typeCode] = res
    })
  }

  return { getDictType, refreshDict }
})

export function useDistStoreHook() {
  return useDistStore()
}
