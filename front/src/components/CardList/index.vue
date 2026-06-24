<!-- 卡片列表 -->
<template>
  <div class="card-list" v-loading="loading" :style="{ height: _height }" ref="cardListRef">
    <el-empty
      v-show="cardData.length === 0"
      :style="{ height: _card_height }"
      :description="emptyText"
      :image-size="100"
    />
    <div
      v-if="cardData.length > 0"
      :style="{ height: _card_height }"
      class="p-3 overflow-y-auto overflow-x-hidden"
    >
      <el-row :gutter="mGutter">
        <el-col v-for="(item, index) in cardData" :key="item.id" :span="24 / mRowNum" class="mb-1">
          <slot :item="item" :index="index" />
        </el-col>
      </el-row>
    </div>

    <div class="card-page" v-if="!hidePagination || !hideDo">
      <el-pagination
        v-if="!hidePagination"
        :small="false"
        :layout="paginationLayout"
        :total="total"
        :page-size="mPageSize"
        :page-sizes="pageSizes"
        background
        v-model:currentPage="currentPage"
        @current-change="paginationChange"
        @update:page-size="pageSizeChange"
      />

      <div class="scTable-do" v-if="!hideDo">
        <el-button v-if="!hideRefresh" @click="refresh" circle style="margin-left: 35px">
          <el-icon><Refresh /></el-icon>
        </el-button>
        <el-popover
          v-if="!hideSetting"
          placement="top"
          title="列表设置"
          :width="400"
          trigger="click"
          :hide-after="0"
        >
          <template #reference>
            <el-button circle style="margin-left: 15px">
              <el-icon><Setting /></el-icon>
            </el-button>
          </template>
          <el-form label-width="100px" label-position="left">
            <el-form-item label="一行显示数">
              <el-radio-group v-model="mRowNum" size="small">
                <el-radio-button label="3">3</el-radio-button>
                <el-radio-button label="4">4</el-radio-button>
                <el-radio-button label="6">6</el-radio-button>
                <el-radio-button label="8">8</el-radio-button>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="列间距">
              <el-input-number v-model="mGutter" :min="1" :max="100" size="small" />
            </el-form-item>
          </el-form>
        </el-popover>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import config from "@/components/CardList/config"
import { computed, onMounted, ref, watch } from "vue"
import { Refresh, Setting } from "@element-plus/icons-vue"

const props = defineProps({
  // 动态数据传接口
  apiObj: { type: Function, default: null },
  // 静态数据传data
  data: { type: Array, default: () => [] },
  // 初始参数
  params: { type: Object, default: () => ({}) },
  rowNum: { type: Number, default: config.rowNum }, // 一行显示个数
  gutter: { type: Number, default: config.gutter }, // 列间距
  pageSize: { type: Number, default: config.pageSize },
  pageSizes: { type: Array, default: config.pageSizes },
  height: { type: [String, Number], default: "100%" },
  hidePagination: { type: Boolean, default: false },
  hideDo: { type: Boolean, default: false },
  hideRefresh: { type: Boolean, default: false },
  hideSetting: { type: Boolean, default: false },
  paginationLayout: { type: String, default: config.paginationLayout },
  rightExcute: { type: Boolean, default: true } // 是否立即调用接口
})

const total = ref(0)
const currentPage = ref(1)
const mPageSize = ref(props.pageSize)
const mParams = ref(props.params)
const cardData = ref([])
const loading = ref(false)
const emptyText = ref("")
const mRowNum = ref(props.rowNum)
const mGutter = ref(props.gutter)

const emit = defineEmits(["dataChange"])

watch(
  () => props.data,
  () => {
    total.value = props.data.length
    getData()
  }
)

const _height = computed(() => {
  return Number(props.height) ? Number(props.height) + "px" : props.height
})
const _card_height = computed(() => {
  return props.hidePagination ? "100%" : "calc(100% - 50px)"
})
onMounted(() => {
  //判断是否静态数据
  if (props.apiObj) {
    if (props.rightExcute) {
      getData()
    }
  } else if (props.data) {
    total.value = props.data.length
    getData()
  }
})

// 分页点击
const paginationChange = () => {
  getData()
}
// 条数变化
const pageSizeChange = size => {
  mPageSize.value = size
  getData()
}
//刷新数据
const refresh = () => {
  getData()
}
//重载数据 替换params
const reload = (params, page = 1) => {
  currentPage.value = page
  mParams.value = params || {}
  getData()
}
//获取数据
const getData = async () => {
  // 静态数据处理
  if (!props.apiObj) {
    if (props.hidePagination) {
      cardData.value = props.data
    } else {
      const startNum = (currentPage.value - 1) * mPageSize.value
      const endNum = currentPage.value * mPageSize.value
      cardData.value = props.data.slice(startNum, endNum)
    }
    return
  }

  // 动态数据处理
  loading.value = true
  const reqData = {
    [config.request.page]: currentPage.value,
    [config.request.pageSize]: mPageSize.value
  }
  if (props.hidePagination) {
    delete reqData[config.request.page]
    delete reqData[config.request.pageSize]
  }
  Object.assign(reqData, mParams.value)

  let res = null
  try {
    res = await props.apiObj(reqData)
  } catch (error) {
    loading.value = false
    if (error.statusText) {
      emptyText.value = error.statusText
    }
    return false
  }
  let response = null
  try {
    response = config.parseData(res)
  } catch (error) {
    loading.value = false
    emptyText.value = "数据格式错误"
    return false
  }
  emptyText.value = "暂无数据"
  if (props.hidePagination) {
    cardData.value = response.data || []
  } else {
    cardData.value = response.rows || []
  }
  total.value = response.total || 0
  loading.value = false
  // this.$refs.scTable && this.$refs.scTable.setScrollTop(0)
  emit("dataChange", cardData.value, res)
}

// 插入行 unshiftRow
const unshiftRow = row => {
  cardData.value.unshift(row)
}
// 插入行 pushRow
const pushRow = row => {
  cardData.value.push(row)
}

defineExpose({ refresh, reload, cardData, pushRow, unshiftRow, currentPage })
</script>

<style lang="scss" scoped>
.card-page {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 20px;
  border-top: 1px solid var(--el-border-color-light);
}
</style>
