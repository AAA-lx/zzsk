<template>
  <sc-dialog
    :model-value="modelValue"
    draggable
    :title="title"
    width="720px"
    :show-fullscreen="false"
    @closed="onClosed"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="建筑物名称" prop="buildingName">
            <el-input
              v-model="form.buildingName"
              placeholder="如：主坝"
              maxlength="200"
              :disabled="changeDisabled"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="建筑物类型" prop="buildingType">
            <sc-select
              v-model="form.buildingType"
              :options="BUILDING_TYPE_OPTIONS"
              placeholder="请选择"
              clearable
              :disabled="changeDisabled"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="投运日期" prop="commissionDate">
            <el-date-picker
              v-model="form.commissionDate"
              type="date"
              placeholder="选择日期"
              value-format="YYYY-MM-DD"
              class="!w-full"
              :disabled="changeDisabled"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="鉴定日期" prop="appraisalDate">
            <el-date-picker
              v-model="form.appraisalDate"
              type="date"
              placeholder="选择日期"
              value-format="YYYY-MM-DD"
              class="!w-full"
              :disabled="changeDisabled"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="鉴定单位" prop="appraisalOrg">
            <el-input
              v-model="form.appraisalOrg"
              placeholder="鉴定承担单位"
              maxlength="200"
              :disabled="changeDisabled"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="评级等级" prop="ratingGrade">
            <sc-select
              v-model="form.ratingGrade"
              :options="RATING_GRADE_OPTIONS"
              placeholder="请选择"
              :disabled="changeDisabled"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="下次鉴定日期" prop="nextAppraisalDate">
            <el-date-picker
              v-model="form.nextAppraisalDate"
              type="date"
              placeholder="用于复检提醒"
              value-format="YYYY-MM-DD"
              class="!w-full"
              :disabled="changeDisabled"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="当前有效" prop="isCurrent">
            <el-switch
              v-model="form.isCurrent"
              :active-value="1"
              :inactive-value="0"
              active-text="是"
              inactive-text="否"
              :disabled="changeDisabled"
            />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="鉴定结论" prop="conclusion">
            <el-input
              v-model="form.conclusion"
              type="textarea"
              :rows="3"
              maxlength="2000"
              show-word-limit
              :disabled="changeDisabled"
            />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="鉴定报告">
            <UploadFile
              ref="uploadRef"
              version="v2"
              need-name
              value-type="string"
              :size-no-limit="true"
              :limit="10"
              suffix=""
              :disabled="changeDisabled"
              :urls="uploadUrls"
            />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注" prop="remark">
            <el-input
              v-model="form.remark"
              type="textarea"
              :rows="2"
              maxlength="500"
              show-word-limit
              :disabled="changeDisabled"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="onClosed">取消</el-button>
      <el-button v-if="type !== 'detail'" type="primary" :loading="loading" @click="save">保存</el-button>
    </template>
  </sc-dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue"
import type { PropType } from "vue"
import { ElNotification } from "element-plus"
import { cloneDeep } from "lodash"
import UploadFile from "@/components/Upload/file/index.vue"
import {
  addEngineeringSafetyAppraisal,
  BUILDING_TYPE_OPTIONS,
  RATING_GRADE_OPTIONS,
  updateEngineeringSafetyAppraisal,
  type EngineeringSafetyAppraisalForm,
  type EngineeringSafetyAppraisalVO
} from "@/api/reservoirPlatform/engineeringSafetyAppraisal"

const props = defineProps({
  modelValue: Boolean,
  title: String,
  type: {
    type: String as PropType<"add" | "edit" | "detail">,
    default: "add"
  },
  detail: {
    type: Object as PropType<EngineeringSafetyAppraisalVO | null>,
    default: null
  }
})

const emit = defineEmits(["update:modelValue", "addSuccess", "editSuccess"])

const changeDisabled = computed(() => props.type === "detail")
const formRef = ref()
const uploadRef = ref<InstanceType<typeof UploadFile> | null>(null)
const loading = ref(false)
const uploadUrls = ref("")

const form = ref<EngineeringSafetyAppraisalForm & { isCurrent: number }>({
  buildingName: "",
  buildingType: "",
  commissionDate: "",
  appraisalDate: "",
  appraisalOrg: "",
  conclusion: "",
  ratingGrade: "",
  nextAppraisalDate: "",
  isCurrent: 1,
  remark: "",
  attachmentJson: ""
})

const rules = {
  buildingName: [{ required: true, message: "请输入建筑物名称", trigger: "blur" }],
  appraisalDate: [{ required: true, message: "请选择鉴定日期", trigger: "change" }],
  ratingGrade: [{ required: true, message: "请选择评级等级", trigger: "change" }]
}

watch(
  () => props.modelValue,
  async v => {
    if (v) {
      initData()
    } else {
      await nextTick()
      formRef.value?.clearValidate()
      uploadRef.value?.deleteUnusedImgs()
    }
  },
  { immediate: true }
)

function initData() {
  if (props.type === "add") {
    form.value = {
      buildingName: "",
      buildingType: "",
      commissionDate: "",
      appraisalDate: "",
      appraisalOrg: "",
      conclusion: "",
      ratingGrade: "",
      nextAppraisalDate: "",
      isCurrent: 1,
      remark: "",
      attachmentJson: ""
    }
    uploadUrls.value = ""
  } else if (props.detail) {
    const d = cloneDeep(props.detail)
    form.value = {
      buildingName: d.buildingName || "",
      buildingType: d.buildingType || "",
      commissionDate: d.commissionDate || "",
      appraisalDate: d.appraisalDate || "",
      appraisalOrg: d.appraisalOrg || "",
      conclusion: d.conclusion || "",
      ratingGrade: d.ratingGrade || "",
      nextAppraisalDate: d.nextAppraisalDate || "",
      // 后端可能返回字符串，统一为数字以便与 el-radio :label 匹配
      isCurrent: d.isCurrent === 0 || d.isCurrent === "0" ? 0 : 1,
      remark: d.remark || "",
      attachmentJson: d.attachmentJson || ""
    }
    uploadUrls.value = d.attachmentJson || ""
  }
}

function onClosed() {
  formRef.value?.clearValidate()
  uploadRef.value?.deleteUnusedImgs()
  emit("update:modelValue", false)
}

/** 组装提交体：空字符串日期勿传给后端，避免 LocalDate 反序列化失败 */
function buildPayload(attachmentJson?: string): EngineeringSafetyAppraisalForm {
  const f = form.value
  return {
    buildingName: f.buildingName,
    buildingType: f.buildingType || undefined,
    commissionDate: f.commissionDate || undefined,
    appraisalDate: f.appraisalDate,
    appraisalOrg: f.appraisalOrg || undefined,
    conclusion: f.conclusion || undefined,
    ratingGrade: f.ratingGrade,
    nextAppraisalDate: f.nextAppraisalDate || undefined,
    isCurrent: f.isCurrent === 0 || f.isCurrent === "0" ? 0 : 1,
    remark: f.remark || undefined,
    attachmentJson: attachmentJson || undefined
  }
}

async function save() {
  if (loading.value || props.type === "detail") return
  try {
    await formRef.value?.validate()
  } catch {
    return
  }
  try {
    loading.value = true
    const attachmentJson = (await uploadRef.value?.uploadImgs(false)) as string
    const payload = buildPayload(attachmentJson)
    if (props.type === "add") {
      await addEngineeringSafetyAppraisal(payload)
      ElNotification.success({ title: "新增成功" })
      emit("addSuccess")
    } else if (props.detail?.id) {
      await updateEngineeringSafetyAppraisal(props.detail.id, payload)
      ElNotification.success({ title: "保存成功" })
      emit("editSuccess")
    }
    onClosed()
  } catch {
    // 全局 http 拦截器已提示
  } finally {
    loading.value = false
  }
}
</script>
