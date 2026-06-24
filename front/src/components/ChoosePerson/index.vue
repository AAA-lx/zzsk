<template>
  <el-container style="height: 400px">
    <el-header>
      <el-input
        v-model="params.keywords"
        placeholder="关键字"
        clearable
        class="!w-[150px] mr-[16px]"
      />
      <el-select
        v-model="params.status"
        placeholder="用户状态"
        clearable
        class="!w-[150px] mr-[16px]"
      >
        <el-option label="启用" value="1" />
        <el-option label="禁用" value="0" />
      </el-select>

      <el-tree-select
        v-model="params.deptId"
        placeholder="请选择部门"
        :data="deptOptions"
        filterable
        check-strictly
        :render-after-expand="false"
        clearable
        class="!w-[150px] mr-[16px]"
      />

      <el-button type="primary" :icon="Search" @click="query">查询</el-button>
      <el-button type="primary" :icon="Check" @click="confirm" v-if="mulitChoose">确定</el-button>
    </el-header>

    <el-main class="nopadding">
      <sc-table
        row-key="id"
        :apiObj="userList"
        ref="tableRef"
        :pageSize="15"
        :pageSizes="[15, 30, 40, 50]"
        highlight-current-row
        @row-click="handleCurrentChange"
        @selection-change="handleSelectionChange"
        :hide-multiple="!mulitChoose"
        :stripe="false"
        @dataChange="dataChange"
      >
        <el-table-column property="username" label="用户名" />
        <el-table-column property="nickname" label="用户昵称" />
        <el-table-column property="mobile" label="手机号" />
        <el-table-column property="genderLabel" label="性别" />
      </sc-table>
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import { onBeforeMount, ref, watch } from "vue"
import { options } from "@/api-sub/system/dept"
import { userList, UserListItem } from "@/api-sub/system/user"
import { Search, Check } from "@element-plus/icons-vue"
import { OptionsResult } from "@/api-sub/system/dictionary"
import { ElNotification } from "element-plus"

const props = defineProps({
  type: Number || String, // 1负责人 2执行人 3审批人
  mulitChoose: Boolean, // 是否多选
  choosedPersonIds: String, // 用于回显
  choosedPersonNames: String // 用于回显
})
const emit = defineEmits(["chooseUser"])

const params = ref({
  keywords: "",
  status: "",
  deptId: ""
})
const tableRef = ref()
const currentRow = ref<UserListItem>({})

// 设备关键词搜索
const query = async () => {
  tableRef.value.reload(params.value, 1, false)
}

watch(
  () => props.type,
  () => {
    // 搜索条件清除
    params.value = {
      keywords: "",
      status: "",
      deptId: ""
    }
    query()
    currentRow.value = {} as UserListItem // 选中清除
    tableRef.value!.setCurrentRow(undefined) //清除高亮块
  }
)

const init = ref(false)
const dataChange = () => {
  // 回显
  if (!init.value && props.mulitChoose && props.choosedPersonIds) {
    init.value = true
    props.choosedPersonIds.split(",").forEach((id, index) => {
      if (id === "") return
      tableRef.value!.toggleRowSelection(
        { id, nickname: props.choosedPersonNames.split(",")[index] },
        true
      )
    })
  }
}
// 高亮用户事件
const handleCurrentChange = row => {
  if (props.mulitChoose) return
  currentRow.value = row
  emit("chooseUser", props.type, currentRow.value.nickname, currentRow.value.id, currentRow.value)
}

// 多选事件
const multipleSelection = ref<UserListItem[]>([])
const handleSelectionChange = (val: UserListItem[]) => {
  multipleSelection.value = val
}

const confirm = () => {
  if (multipleSelection.value.length === 0) {
    ElNotification.success({
      title: "提示",
      message: "请选择人员"
    })
    return
  }
  emit(
    "chooseUser",
    props.type,
    multipleSelection.value.map(item => item.nickname).join(","),
    multipleSelection.value.map(item => item.id).join(","),
    multipleSelection.value
  )
}

/** 获取部门下拉选项 */
onBeforeMount(() => {
  getDeptOptions()
})
const deptOptions = ref<OptionsResult[]>()
const getDeptOptions = async () => {
  deptOptions.value = await options()
}
</script>

<style lang="scss" scoped></style>
