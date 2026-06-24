<template>
  <div class="mobileListPickerDrawer" :class="{ 'bg-disabled': props.disabled }">
    <div
      @click="handleClick"
      class="fakeSelect"
      :style="{ cursor: props.disabled ? 'not-allowed' : 'pointer' }"
    >
      <template v-if="modelLabel">
        <span
          class="whitespace-nowrap overflow-hidden text-ellipsis"
          style="font-size: 14px"
          :style="{ color: props.disabled ? '#a8abb2' : 'auto' }"
        >
          {{ modelLabel }}
        </span>
        <el-icon @click.stop="handleClear" v-if="!props.disabled">
          <CircleClose color="#a8abb2" />
        </el-icon>
      </template>
      <template v-else>
        <span style="color: #a8abb2; font-size: 14px">
          请选择{{ props.nickname || props.name }}
        </span>
        <el-icon><ArrowDown color="#a8abb2" /></el-icon>
      </template>
    </div>
    <el-drawer v-model="drawerShow" direction="rtl" size="70%" @closed="handleClose">
      <template #header>
        <h4>选择{{ nickname || name }}</h4>
      </template>
      <template #default>
        <div class="sticky top-0">
          <div style="background-color: white">
            <el-form>
              <el-form-item :label="searchObj.label">
                <el-input v-model="params[searchObj.value]" placeholder="请输入" clearable />
              </el-form-item>
            </el-form>
            <div class="flex gap-5 mt-2">
              <el-button type="primary" @click="query" class="flex-1">查询</el-button>
              <el-button type="primary" @click="reset" class="flex-1">重置</el-button>
            </div>
          </div>
        </div>
        <el-table
          ref="tableRef"
          row-key="id"
          :data="list"
          style="height: calc(100% - 100px)"
          @row-click="handleRowClick"
        >
          <el-table-column :prop="rowObj.value" :label="rowObj.label" align="center" />
        </el-table>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: "mobileListPickerDrawer" })
import { ArrowDown, CircleClose } from "@element-plus/icons-vue"
import { ref, watch, nextTick } from "vue"
import { userList, getUserDetail } from "@/api-sub/system/user"
import { OptionsResult } from "@/api-sub/system/dictionary"
import { TableInstance } from "element-plus"
const props = defineProps({
  name: String, // 既是类型也是名称
  nickname: String,
  modelValue: String || Number, // 控制弹窗显示
  disabled: {
    type: Boolean,
    default: false
  },
  valueKey: {
    // 需要返回key是列表中的哪一个
    type: String,
    default: "id"
  },
  // 需要传递的默认查询参数
  search: {
    type: Object,
    default: () => ({})
  }
})
const emit = defineEmits(["update:modelValue", "change"])
const tableRef = ref<TableInstance>()
const listApi = ref()
const detailApi = ref()
const searchObj = ref<OptionsResult>({ label: "", value: "" })
const rowObj = ref<OptionsResult>({ label: "", value: "" })
const modelLabel = ref()
const params = ref<any>({ pageNum: 1, pageSize: 15 })
watch(
  () => props.name,
  value => {
    switch (value) {
      case "用户":
        listApi.value = userList
        detailApi.value = getUserDetail
        searchObj.value = { label: "关键字", value: "keywords" }
        rowObj.value = { label: "用户昵称", value: "nickname" }
        break
    }
    try {
      if (typeof listApi.value !== "function") {
        throw new Error("请输入正确的name类型")
      }
    } catch (e) {
      console.log(e)
    }
  },
  { immediate: true }
)

const list = ref([])
let loading = false
const finished = ref(false) // 全部加载完毕
watch(
  () => props.search,
  () => {
    params.value = { ...params.value, ...props.search }
  },
  { deep: true }
)
// 查询
const query = () => {
  params.value.pageNum = 1
  list.value = []
  empty.value = false
  loading = false
  finished.value = false
  getList()
}
// 重置
function reset() {
  params.value = { pageNum: 1, pageSize: 20, ...props.search }
  query()
}

const empty = ref(false)
const getList = async () => {
  console.log("getList")

  if (loading) {
    return
  }
  loading = true
  const res = await listApi.value(params.value)
  loading = false
  const total = res.total
  if (total === 0) {
    empty.value = true
  } else {
    empty.value = false
  }
  list.value.push(...res.list)
  if (list.value.length >= total) {
    finished.value = true
  }
}

const drawerShow = ref(false)
/** 滚动到底部则加载更多 */
function handleScroll({ target }) {
  if (loading) return // 防止重复加载
  const { scrollTop, clientHeight, scrollHeight } = target
  // 阈值（距离底部 20px 时触发）
  const threshold = 20
  if (scrollTop + clientHeight >= scrollHeight - threshold) {
    params.value.pageNum++
    getList()
  }
}
function handleClick() {
  if (!props.disabled) {
    // 打开抽屉
    query()
    drawerShow.value = true
    nextTick(() => {
      // 监听表格滚动事件
      const tableEl = tableRef.value.$el.querySelector(".el-scrollbar__wrap")
      tableEl.addEventListener("scroll", handleScroll)
    })
  }
}
function handleRowClick(row: any) {
  modelLabel.value = row[rowObj.value.value]
  emit("update:modelValue", row[props.valueKey])
  emit("change", row)
  drawerShow.value = false
}
function handleClear() {
  modelLabel.value = undefined
  emit("update:modelValue", undefined)
  emit("change", undefined, true)
}

function handleClose() {
  // 表格滚动监听器移除
  const tableEl = tableRef.value?.$el?.querySelector(".el-scrollbar__wrap")
  if (tableEl) {
    tableEl.removeEventListener("scroll", handleScroll)
  }
}

watch(
  () => props.modelValue,
  value => {
    if (!value) {
      // 删除value的时候也清空label
      modelLabel.value = undefined
    } else if (props.modelValue && !modelLabel.value) {
      if (props.valueKey === "id") {
        detailApi.value(props.modelValue).then(res => {
          modelLabel.value = res[rowObj.value.value]
          emit("change", res, false)
        })
      } else {
        // 详情是不可编辑所以直接展示值不掉接口
        modelLabel.value = props.modelValue
      }
    }
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.mobileListPickerDrawer {
  display: flex;
  width: 100%;
  height: 32px;
  .fakeSelect {
    flex-grow: 1;
    border: 1px solid #dcdfe6;
    padding: 1px 11px;
    border-radius: 4px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }
  :deep(.el-drawer__header) {
    margin-bottom: 0;
  }
}
.bg-disabled {
  background-color: var(--el-disabled-bg-color);
}
</style>
