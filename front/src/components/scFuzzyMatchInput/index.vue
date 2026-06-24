<template>
  <el-autocomplete
    class="scFuzzyMatchInput"
    v-model="matchValue"
    :fetch-suggestions="querySearch"
    :trigger-on-focus="false"
    v-bind="$attrs"
    @select="handleSelect"
  />
</template>
<script lang="ts" setup>
defineOptions({ name: "SCFuzzyMatchInput" })
import { userList } from "@/api-sub/system/user"
import { ref, watch } from "vue"
import { unionBy } from "lodash-es"
const KEY_DIST = {
  站点: "siteName", // 站点
  用户: "keywords"
}
const props = defineProps({
  modelValue: {
    type: String,
    default: undefined
  },
  // 模糊匹配的数据类型
  type: {
    type: String,
    default: undefined,
    required: true
  },
  // sampleName类型查询字段时key，返回字段是stationName，所以只能引入额外的字段
  resultKey: {
    type: String,
    default: undefined
  },
  // 灵活的查询参数
  params: {
    type: Object,
    default: () => ({})
  }
})

const matchValue = ref(props.modelValue)
let filterArr = []
const emit = defineEmits(["update:modelValue", "select"])
let filterFun: Function
// 固定的查询参数
const filterParams: any = {
  pageSize: 30,
  pageNum: 1,
  _noLoading: true
}
watch(
  () => props.modelValue,
  val => {
    matchValue.value = val
    querySearch(val, () => {
      emit(
        "select",
        filterArr.find(i => i[props.resultKey || KEY_DIST[props.type]] === val)
      )
    })
  },
  { immediate: true }
)

watch(
  () => props.type,
  val => {
    if (val) {
      switch (val) {
        case "用户":
          filterFun = userList
          break
      }
    }
  },
  { immediate: true }
)

watch(
  () => matchValue.value,
  val => {
    emit("update:modelValue", val)
  }
)
function querySearch(queryString: string, callback: (arg: any) => void) {
  // 未传type或者传的type不合法
  if (!filterFun) {
    return callback([])
  }
  filterFun({
    [KEY_DIST[props.type]]: queryString,
    ...filterParams,
    ...props.params
  }).then(res => {
    // 去重一下
    filterArr = unionBy(res.list, props.resultKey || KEY_DIST[props.type])
    callback(filterArr.map(item => ({ value: item[props.resultKey || KEY_DIST[props.type]] })))
  })
}

function handleSelect(item: { value: string }) {
  console.log(item.value)
  emit(
    "select",
    filterArr.find(i => i[props.resultKey || KEY_DIST[props.type]] === item.value)
  )
}
</script>
<style lang="scss">
.scFuzzyMatchInput {
  position: relative;
  z-index: 1;
}
</style>
