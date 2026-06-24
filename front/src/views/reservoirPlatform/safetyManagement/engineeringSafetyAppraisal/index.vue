<template>
  <div class="engineering-safety-appraisal">
    <el-container class="platform-page-panel">
      <el-header class="panel-header">
        <span class="mr-2 text-sm panel-label">建筑物名称</span>
        <el-input
          v-model="params.buildingName"
          placeholder="请输入"
          clearable
          class="!w-[160px] mr-4"
          @keyup.enter="query"
        />
        <span class="mr-2 text-sm panel-label">评级等级</span>
        <sc-select
          v-model="params.ratingGrade"
          :options="RATING_GRADE_OPTIONS"
          placeholder="全部"
          clearable
          class="!w-[140px] mr-4"
        />
        <span class="mr-2 text-sm panel-label">鉴定年度</span>
        <el-date-picker
          v-model="appraisalYear"
          type="year"
          placeholder="全部"
          value-format="YYYY"
          clearable
          class="!w-[120px] mr-4"
        />
        <el-button type="primary" :icon="Search" @click="query">查询</el-button>
        <el-button :icon="Refresh" @click="reset">重置</el-button>
      </el-header>
      <el-main class="panel-main">
        <div class="toolbar">
          <el-button type="primary" :icon="Plus" @click="operation('add')">新增</el-button>
          <el-button type="danger" :icon="Delete" @click="operation('delete')">删除</el-button>
        </div>
        <sc-table
          ref="tableRef"
          row-key="id"
          :api-obj="pageEngineeringSafetyAppraisals"
          :params="tableParams"
          @selection-change="handleSelectionChange"
          :hide-multiple="false"
          height="calc(100% - 52px)"
        >
          <el-table-column type="selection" width="48" />
          <el-table-column prop="buildingName" label="建筑物名称" min-width="120" />
          <el-table-column label="建筑物类型" width="110">
            <template #default="{ row }">
              {{ labelOfBuildingType(row.buildingType) }}
            </template>
          </el-table-column>
          <el-table-column prop="commissionDate" label="投运日期" width="120" />
          <el-table-column prop="appraisalDate" label="鉴定日期" width="120" />
          <el-table-column prop="appraisalOrg" label="鉴定单位" min-width="160" show-overflow-tooltip />
          <el-table-column label="评级等级" width="100">
            <template #default="{ row }">
              <el-tag :type="ratingTagType(row.ratingGrade)" effect="dark" size="small">
                {{ labelOfRatingGrade(row.ratingGrade) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="下次鉴定" width="130">
            <template #default="{ row }">
              <span>{{ row.nextAppraisalDate || "-" }}</span>
              <el-tag v-if="isAppraisalDueSoon(row.nextAppraisalDate)" type="warning" size="small" class="ml-1">
                即将到期
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="当前有效" width="90">
            <template #default="{ row }">
              <el-tag :type="row.isCurrent === 1 ? 'success' : 'info'" size="small">
                {{ row.isCurrent === 1 ? "是" : "否" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link :icon="View" @click="operation('detail', row)">详情</el-button>
              <el-button type="primary" link :icon="Edit" @click="operation('edit', row)">编辑</el-button>
            </template>
          </el-table-column>
        </sc-table>
      </el-main>
    </el-container>

    <AddEditDialog
      v-model="showAddEditDialog"
      :title="dialogTitle"
      :type="dialogType"
      :detail="currentRow"
      @add-success="query"
      @edit-success="updateList"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue"
import { Search, Refresh, Plus, Delete, Edit, View } from "@element-plus/icons-vue"
import { ElMessageBox, ElNotification } from "element-plus"
import AddEditDialog from "./components/AddEditDialog.vue"
import {
  deleteEngineeringSafetyAppraisals,
  getEngineeringSafetyAppraisalById,
  labelOfBuildingType,
  labelOfRatingGrade,
  pageEngineeringSafetyAppraisals,
  RATING_GRADE_OPTIONS,
  type EngineeringSafetyAppraisalPageQuery,
  type EngineeringSafetyAppraisalVO
} from "@/api/reservoirPlatform/engineeringSafetyAppraisal"

defineOptions({ name: "EngineeringSafetyAppraisalManagement" })

const params = ref<EngineeringSafetyAppraisalPageQuery>({})
const appraisalYear = ref<string>()
const tableRef = ref()
const multipleSelection = ref<EngineeringSafetyAppraisalVO[]>([])

const tableParams = computed(() => ({
  ...params.value,
  appraisalYear: appraisalYear.value ? Number(appraisalYear.value) : undefined
}))

const showAddEditDialog = ref(false)
const dialogType = ref<"add" | "edit" | "detail">("add")
const dialogTitle = ref("")
const currentRow = ref<EngineeringSafetyAppraisalVO | null>(null)

function query() {
  tableRef.value?.reload(tableParams.value)
}

// 动态嵌入首页时，确保表格挂载后拉取数据
onMounted(() => {
  nextTick(() => query())
})

function updateList() {
  tableRef.value?.refresh()
}

function reset() {
  params.value = {}
  appraisalYear.value = undefined
  query()
}

function handleSelectionChange(rows: EngineeringSafetyAppraisalVO[]) {
  multipleSelection.value = rows
}

function ratingTagType(grade?: string) {
  if (grade === "CLASS_1") return "success"
  if (grade === "CLASS_2") return "warning"
  if (grade === "CLASS_3") return "danger"
  return "info"
}

/** 90 天内到期则提示复检 */
function isAppraisalDueSoon(dateStr?: string) {
  if (!dateStr) return false
  const due = new Date(dateStr).getTime()
  const now = Date.now()
  const days = (due - now) / (1000 * 60 * 60 * 24)
  return days >= 0 && days <= 90
}

async function operation(key: string, row?: EngineeringSafetyAppraisalVO) {
  if (key === "add") {
    dialogType.value = "add"
    dialogTitle.value = "新增鉴定记录"
    currentRow.value = null
    showAddEditDialog.value = true
    return
  }
  if (key === "edit" || key === "detail") {
    if (!row?.id) return
    const detail = await getEngineeringSafetyAppraisalById(row.id)
    dialogType.value = key === "detail" ? "detail" : "edit"
    dialogTitle.value = key === "detail" ? "鉴定详情" : "编辑鉴定记录"
    currentRow.value = detail
    showAddEditDialog.value = true
    return
  }
  if (key === "delete") {
    if (!multipleSelection.value.length) {
      ElNotification.warning({ title: "请先勾选要删除的记录" })
      return
    }
    await ElMessageBox.confirm("确定删除所选鉴定记录吗？", "提示", { type: "warning" })
    const ids = multipleSelection.value.map(r => r.id).join(",")
    await deleteEngineeringSafetyAppraisals(ids)
    ElNotification.success({ title: "删除成功" })
    query()
  }
}
</script>

<style scoped lang="scss">
.engineering-safety-appraisal {
  height: 100%;
  padding: 12px;
}

.platform-page-panel {
  height: 100%;
  overflow: hidden;
  background: rgb(255 255 255 / 96%);
  border: 1px solid rgb(0 180 255 / 25%);
  border-radius: 8px;
  box-shadow: 0 8px 32px rgb(0 0 0 / 25%);
}

.panel-header {
  display: flex;
  align-items: center;
  height: auto !important;
  padding: 12px 16px !important;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.panel-label {
  color: var(--el-text-color-regular);
}

.panel-main {
  display: flex;
  flex-direction: column;
  padding: 0 !important;
  overflow: hidden;
}

.toolbar {
  padding: 10px 12px;
  background: var(--el-bg-color);
}
</style>
