<template>
  <div class="scListPickerDialog" :class="{ 'bg-disabled': props.disabled }">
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

    <el-Dialog append-to-body v-model="dialogShow" :title="title" width="800px" top="20vh">
      <el-row
        :gutter="20"
        class="py-[10px] flex items-center"
        style="background-color: var(--el-bg-color)"
        v-if="filters.length > 0"
      >
        <el-col :span="8" v-for="item of filters" :key="item.label">
          <el-input
            v-if="item.type === 'input' || !item.type"
            v-model="params[item.value]"
            :placeholder="item.label"
            clearable
          />
          <sc-select
            v-else-if="item.type === 'scSelect'"
            v-model="params[item.value]"
            :placeholder="item.label"
            :dist="item.dist"
            :options="item.options"
            clearable
            filterable
            :allow-create="item.allowCreate"
          />
        </el-col>
        <el-col :span="8">
          <el-button type="primary" :icon="Search" @click="query">查询</el-button>
          <el-button type="primary" :icon="Refresh" @click="reset">重置</el-button>
        </el-col>
      </el-row>
      <sc-table
        v-if="dialogShow"
        :params="params"
        ref="tablePicker"
        :apiObj="listApi"
        :row-key="props.valueKey"
        height="400"
        highlight-current-row
        @row-click="handleRowClick"
        @selection-change="handleSelectionChange"
        :hideDo="true"
        :stripe="false"
        :hideMultiple="!props.multiple"
      >
        <el-table-column v-for="item of columns" :key="item.value">
          <template #header>
            <div :style="{ 'text-align': item.align || 'center' }">{{ item.label }}</div>
          </template>
          <template #default="{ row }">
            <div :style="{ 'text-align': item.align || 'center' }">{{ row[item.value] }}</div>
          </template>
        </el-table-column>
      </sc-table>

      <template #footer v-if="props.multiple && !props.disabled">
        <div style="text-align: left">
          <el-tag
            v-for="item in multipleRows"
            :key="item[props.valueKey]"
            style="margin: 2px"
            closable
            @close="handleCloseTag(item)"
          >
            {{ item[valueLabel] }}
          </el-tag>
        </div>
        <div>
          <el-button @click="dialogShow = false">返回</el-button>
          <el-button type="primary" @click="confirm">选择</el-button>
        </div>
      </template>
    </el-Dialog>
  </div>
</template>
<script lang="ts" setup>
defineOptions({ name: "scListPickerDialog" })
import { Search, Refresh, CircleClose, ArrowDown } from "@element-plus/icons-vue"
import { OptionsResult } from "@/api-sub/system/dictionary"
import { ref, watch, nextTick } from "vue"
import { getModelInfo, list } from "@/api-sub/workFlow/model"
import { userList, getUserDetail } from "@/api-sub/system/user"
import { getOpsTagDictList, getOpsTagDictById } from "@/api-sub/system/opsTag"
interface filter {
  label: string
  value: string
  type?: "input" | "scSelect" // 暂只支持输入框
  dist?: string
  options?: OptionsResult[]
  allowCreate?: boolean
}

const props = defineProps({
  modelValue: String,
  name: String,
  valueKey: {
    // 需要返回key是列表中的哪一个
    type: String,
    default: "id"
  },
  disabled: {
    type: Boolean,
    default: false
  },
  // 是否多选
  multiple: {
    type: Boolean,
    default: false
  },
  // 需要传递的默认查询参数
  search: {
    type: Object,
    default: () => ({})
  },
  nickname: {
    type: String,
    default: undefined
  },
  // 有些列表接口没有对应的详情接口，需要手动传递label，传了就不会调用详情接口
  label: {
    type: String,
    default: ""
  }
})
const emit = defineEmits(["update:modelValue", "change"])
const params = ref({ ...props.search })
const modelLabel = ref(props.label)
const tablePicker = ref()

// 查询
const query = () => {
  tablePicker.value?.reload(params.value, undefined, false)
}
// 重置
function reset() {
  params.value = { ...props.search }
  tablePicker.value?.reload(params.value, undefined, false)
}
watch(
  () => props.search,
  () => {
    params.value = { ...params.value, ...props.search }
  },
  { deep: true }
)
const listApi = ref()
const detailApi = ref()
const title = ref("")
let valueLabel = "name"
const filters = ref<filter[]>([])
const columns = ref<
  {
    label?: string
    value?: string
    align?: string
  }[]
>([])

watch(
  () => props.name,
  value => {
    title.value = "选择" + (props.nickname || props.name)
    switch (value) {
      case "流程":
        listApi.value = list
        detailApi.value = getModelInfo
        valueLabel = "name"
        filters.value = [{ label: "模型名称", value: "name" }]
        columns.value = [{ label: "模型名称", value: "name" }]
        break
      case "用户":
        listApi.value = userList
        detailApi.value = getUserDetail
        valueLabel = "nickname"
        filters.value = [{ label: "关键字", value: "keywords" }]
        columns.value = [
          { label: "用户昵称", value: "nickname" },
          { label: "手机号", value: "mobile" },
          { label: "性别", value: "genderLabel" }
        ]
        break
      case "用户标签":
        listApi.value = getOpsTagDictList
        detailApi.value = getOpsTagDictById
        valueLabel = "tagName"
        filters.value = [
          { label: "标签名称", value: "tagName" },
          { label: "标签类型", value: "tagType" }
        ]
        columns.value = [
          { label: "标签类型", value: "tagName" },
          { label: "标签类型", value: "tagType" }
        ]
        break
    }
  },
  { immediate: true }
)

const dialogShow = ref(false)
function handleClick() {
  if (!props.disabled) {
    // 打开弹窗
    dialogShow.value = true
    nextTick(() => {
      if (props.modelValue && props.multiple) {
        const arr = props.modelValue.split(",")
        arr.forEach((item: any) => {
          tablePicker.value?.toggleRowSelection({ [props.valueKey]: item }, true)
        })
      }
    })
  }
}
// 单选专用
function handleRowClick(row: any) {
  if (!props.multiple) {
    modelLabel.value = row[valueLabel] || "-"
    emit("update:modelValue", row[props.valueKey])
    emit("change", row, true)
    dialogShow.value = false
  }
}

const multipleRows = ref<any[]>([])
function handleSelectionChange(rows: any) {
  multipleRows.value = rows
  for (let i = 0; i < multipleRows.value.length; i++) {
    if (Object.keys(multipleRows.value[i]).length == 1 && multipleRows.value[i][props.valueKey]) {
      // 如果只有一个id，证明这条数据并不是用户新选择的，而是带进来的，带进来的数据是没有label的，需要重新调用详情接口获取
      detailApi.value(multipleRows.value[i][props.valueKey]).then((res: any) => {
        // 用户详情接口特殊，详情返回只有userId，没有id，所以需要转换一下
        if (props.name === "用户") {
          res.id = res.userId
        }
        // 不能把res直接赋值，因为赋值会修改原rows的内存地址，导致下面handleCloseTag时设置取消选中失效
        Object.assign(multipleRows.value[i], res)
      })
    }
  }
}

function handleCloseTag(item) {
  const find = multipleRows.value.find(i => i[props.valueKey] === item[props.valueKey])
  tablePicker.value?.toggleRowSelection(find, false)
}

async function confirm() {
  if (multipleRows.value.length > 0) {
    modelLabel.value = multipleRows.value.map(item => item[valueLabel]).join(",")
    const keys = multipleRows.value.map(item => item[props.valueKey])
    emit("update:modelValue", keys.join(","))
    emit("change", multipleRows.value, true)
    dialogShow.value = false
  } else {
    emit("update:modelValue", undefined)
    emit("change", undefined, true)
    dialogShow.value = false
  }
}
function handleClear() {
  multipleRows.value = []
  emit("update:modelValue", undefined)
  emit("change", undefined, true)
}

watch(
  () => props.modelValue,
  value => {
    if (!value) {
      // 删除value的时候也清空label
      modelLabel.value = undefined
    } else if (props.modelValue && !modelLabel.value) {
      // 针对有初始值的情况，在拉到数据的时候需要find对应的name
      if (props.multiple) {
        const arr = props.modelValue.split(",")
        // 循环调用详情接口根据id获取name
        Promise.all(
          arr.map(item => {
            return new Promise((resolve, reject) => {
              detailApi
                .value(item)
                .then(res => {
                  resolve(res[valueLabel])
                })
                .catch(err => {
                  reject(err)
                })
            })
          })
        )
          .then(res => {
            modelLabel.value = res.join(",")
          })
          .catch(err => {
            modelLabel.value = undefined
            console.error(err)
          })
      } else {
        if (props.valueKey === "id") {
          detailApi.value(props.modelValue).then(res => {
            modelLabel.value = res[valueLabel]
            emit("change", res, false)
          })
        } else {
          // 详情是不可编辑所以直接展示值不掉接口
          modelLabel.value = props.modelValue
        }
      }
    }
  },
  {
    immediate: true
  }
)
</script>
<style lang="scss">
.scListPickerDialog {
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
}
.bg-disabled {
  background-color: var(--el-disabled-bg-color);
}
</style>
