<template>
  <div class="original-voucher-attachment-management">
    <el-container class="index-container voucher-layout">
      <el-aside width="260px" class="voucher-aside">
        <div class="aside-inner">
          <div class="category-header">
            <span class="category-title">凭证分类</span>
            <el-button type="primary" :icon="Plus" @click="showCategoryDialog = true">新增凭证</el-button>
          </div>
          <el-scrollbar class="category-scroll">
            <ul v-if="categories.length" class="category-list">
              <li
                v-for="item in categories"
                :key="item.id"
                :class="['category-item', { active: String(item.id) === selectedCategoryId }]"
                @click="selectCategory(String(item.id))"
              >
                {{ item.name }}
              </li>
            </ul>
            <div v-else class="category-empty">
              <el-empty description="暂无分类，请先新增凭证" :image-size="72" />
            </div>
          </el-scrollbar>
        </div>
      </el-aside>
      <el-container direction="vertical" class="main-wrap">
        <el-header class="!h-auto !p-3 main-header">
          <span class="mr-2 text-sm text-[var(--el-text-color-regular)]">文件名称:</span>
          <el-input
            v-model="params.fileName"
            placeholder="请输入"
            clearable
            class="!w-[200px] mr-4"
            @keyup.enter="query"
          />
          <span class="mr-2 text-sm text-[var(--el-text-color-regular)]">所属时间:</span>
          <el-date-picker
            v-model="monthRange"
            type="monthrange"
            range-separator="至"
            start-placeholder="开始"
            end-placeholder="结束"
            value-format="YYYY-MM"
            class="voucher-month-range mr-4"
            clearable
          />
          <el-button type="primary" :icon="Search" @click="query">查询</el-button>
          <el-button :icon="Refresh" @click="reset">重置</el-button>
        </el-header>
        <el-main class="!p-0 main-el-main">
          <div class="p-[10px]" style="background-color: var(--el-bg-color)">
            <el-button
              type="primary"
              :icon="Plus"
              :disabled="!selectedCategoryId"
              @click="operation('add')"
            >
              新增
            </el-button>
            <el-button type="danger" :icon="Delete" @click="operation('delete')">删除</el-button>
          </div>
          <sc-table
            ref="tableRef"
            row-key="id"
            :apiObj="attachmentPageApi"
            :params="params"
            :hideMultiple="false"
            height="calc(100% - 52px)"
            @selection-change="handleSelectionChange"
          >
            <el-table-column
              prop="fileName"
              label="文件名称"
              min-width="160"
              show-overflow-tooltip
            />
            <el-table-column prop="belongMonth" label="所属时间" min-width="100" />
            <el-table-column
              prop="uploaderName"
              label="上传人"
              min-width="100"
              show-overflow-tooltip
            />
            <el-table-column prop="uploadTime" label="上传时间" min-width="170" />
            <el-table-column label="操作" fixed="right" min-width="140">
              <template #default="{ row: r }">
                <el-button type="primary" link @click="operation('detail', r)">详情</el-button>
                <el-button type="primary" link @click="operation('edit', r)">编辑</el-button>
              </template>
            </el-table-column>
          </sc-table>
        </el-main>
      </el-container>
    </el-container>

    <AddCategoryDialog v-model="showCategoryDialog" @success="onCategorySaved" />

    <OriginalVoucherAttachmentDialog
      v-model="showAddEditDialog"
      :title="title"
      :type="type"
      :detail="row"
      :category-id="params.categoryId || ''"
      @addSuccess="query"
      @editSuccess="updateList"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * 原始凭证附件管理 — 左侧凭证分类 + 右侧列表（筛选、分页、批量删除、详情/编辑）。
 * 布局与样式对齐 enc 项目 voucherAttachmentManagement/index.vue（voucher-layout / voucher-aside 等）。
 */
import { ref, onMounted, watch } from "vue"
import { Search, Plus, Refresh, Delete } from "@element-plus/icons-vue"
import { ElMessageBox, ElNotification } from "element-plus"
import {
  listOriginalVoucherCategories,
  pageOriginalVoucherAttachments,
  getOriginalVoucherAttachmentById,
  deleteOriginalVoucherAttachments,
  type OriginalVoucherCategoryVO,
  type OriginalVoucherAttachmentVO,
  type OriginalVoucherAttachmentPageQuery
} from "@/api/carbonVerificationSupport/originalVoucherAttachment"
import AddCategoryDialog from "./components/AddCategoryDialog.vue"
import OriginalVoucherAttachmentDialog from "./components/OriginalVoucherAttachmentDialog.vue"

defineOptions({
  name: "OriginalVoucherAttachmentManagement"
})

const categories = ref<OriginalVoucherCategoryVO[]>([])
const selectedCategoryId = ref<string>("")
const params = ref<OriginalVoucherAttachmentPageQuery>({
  categoryId: undefined,
  fileName: "",
  belongMonthStart: "",
  belongMonthEnd: ""
})
const monthRange = ref<[string, string] | null>(null)
const tableRef = ref()

const showCategoryDialog = ref(false)
const showAddEditDialog = ref(false)
const type = ref<"add" | "edit" | "detail">("add")
const title = ref("")
const row = ref<OriginalVoucherAttachmentVO | null>(null)

const multipleSelection = ref<OriginalVoucherAttachmentVO[]>([])

/** 未选分类时不请求后端，避免报错（与 enc listApi 行为一致） */
function attachmentPageApi(req: Record<string, unknown>) {
  const q = req as OriginalVoucherAttachmentPageQuery
  if (q.categoryId == null || q.categoryId === "") {
    return Promise.resolve({ list: [], total: 0 })
  }
  return pageOriginalVoucherAttachments(q)
}

watch(
  () => monthRange.value,
  range => {
    if (range && range.length === 2) {
      params.value.belongMonthStart = range[0]
      params.value.belongMonthEnd = range[1]
    } else {
      params.value.belongMonthStart = ""
      params.value.belongMonthEnd = ""
    }
  }
)

watch(
  () => selectedCategoryId.value,
  id => {
    params.value.categoryId = id || undefined
    query()
  }
)

function query() {
  tableRef.value?.reload({ ...params.value })
}

function updateList() {
  tableRef.value?.refresh()
}

function reset() {
  params.value.fileName = ""
  params.value.belongMonthStart = ""
  params.value.belongMonthEnd = ""
  monthRange.value = null
  query()
}

async function loadCategories() {
  try {
    const list = await listOriginalVoucherCategories()
    categories.value = list || []
  } catch {
    categories.value = []
  }
}

/** 新增分类成功后刷新侧栏并选中最新一条（按数字 id 最大，与 enc 一致） */
async function onCategorySaved() {
  await loadCategories()
  if (categories.value.length) {
    const max = categories.value.reduce((a, c) =>
      Number(c.id) > Number(a.id) ? c : a
    )
    selectedCategoryId.value = String(max.id)
  }
}

function selectCategory(id: string) {
  selectedCategoryId.value = id
}

function handleSelectionChange(rows: OriginalVoucherAttachmentVO[]) {
  multipleSelection.value = rows
}

async function operation(key: "add" | "edit" | "detail" | "delete", selectRow?: OriginalVoucherAttachmentVO) {
  switch (key) {
    case "add":
      if (!selectedCategoryId.value) {
        ElNotification.warning({ title: "提示", message: "请先选择左侧凭证分类" })
        return
      }
      type.value = "add"
      title.value = "新增凭证"
      row.value = null
      showAddEditDialog.value = true
      break
    case "edit":
      if (!selectRow?.id) return
      try {
        row.value = await getOriginalVoucherAttachmentById(String(selectRow.id))
        type.value = "edit"
        title.value = "编辑凭证"
        showAddEditDialog.value = true
      } catch {
        // 全局 http 已提示
      }
      break
    case "detail":
      if (!selectRow?.id) return
      try {
        row.value = await getOriginalVoucherAttachmentById(String(selectRow.id))
        type.value = "detail"
        title.value = "查看凭证"
        showAddEditDialog.value = true
      } catch {
        // 全局 http 已提示
      }
      break
    case "delete":
      if (multipleSelection.value.length === 0) {
        ElNotification.warning({ title: "提示", message: "请先勾选要删除的记录" })
        return
      }
      ElMessageBox.confirm(`确定删除选中的 ${multipleSelection.value.length} 条记录？`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(async () => {
          const ids = multipleSelection.value.map(r => String(r.id)).join(",")
          await deleteOriginalVoucherAttachments(ids)
          ElNotification.success({ title: "提示", message: "删除成功" })
          query()
        })
        .catch(() => {})
      break
    default:
      break
  }
}

onMounted(() => {
  loadCategories()
})
</script>

<style lang="scss" scoped>
.original-voucher-attachment-management {
  height: 100%;
}
.voucher-layout {
  height: 100%;
  gap: 12px;
}
.voucher-aside {
  flex-shrink: 0;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: var(--el-border-radius-base);
  overflow: hidden;
  background: var(--el-bg-color);
}
.aside-inner {
  padding: 12px;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.category-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  flex-shrink: 0;
}
.category-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.category-empty {
  padding: 24px 8px;
  :deep(.el-empty__description) {
    font-size: 12px;
  }
}
.category-scroll {
  flex: 1;
  min-height: 0;
}
.category-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.category-item {
  padding: 10px 12px;
  margin-bottom: 4px;
  border-radius: 4px;
  border: 1px solid transparent;
  cursor: pointer;
  font-size: 14px;
  color: var(--el-text-color-primary);
  &:hover {
    background: var(--el-fill-color-light);
  }
  &.active {
    background: var(--el-color-primary-light-9);
    color: var(--el-color-primary);
    font-weight: 500;
    border-color: var(--el-color-primary);
  }
}
.main-wrap {
  min-width: 0;
  overflow: hidden;
}
.main-header {
  border-bottom: 1px solid var(--el-border-color-lighter);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  /**
   * 月份范围：与 enc 一致，覆盖 EP 宽度变量，避免日期框过窄/错位。
   */
  :deep(.voucher-month-range.el-date-editor--monthrange) {
    --el-date-editor-width: 300px;
    --el-date-editor-monthrange-width: 300px;
    width: 300px !important;
    min-width: 300px !important;
    max-width: 300px;
    box-sizing: border-box;
  }
  :deep(.voucher-month-range .el-range-input) {
    min-width: 0 !important;
    flex: 1;
  }
}
.main-el-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}
</style>
