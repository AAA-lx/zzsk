<template>
  <scDialog
    :modelValue="modelValue"
    draggable
    :title="title"
    width="640"
    :show-fullscreen="false"
    @closed="onClosed"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-form-item label="文件名称" prop="fileName">
        <el-input
          v-model="form.fileName"
          placeholder="请输入文件名称"
          maxlength="500"
          show-word-limit
          :disabled="changeDisabled"
        />
      </el-form-item>
      <el-form-item label="所属时间" prop="belongMonth">
        <el-date-picker
          v-model="form.belongMonth"
          type="month"
          placeholder="选择年月"
          value-format="YYYY-MM"
          class="!w-full"
          :disabled="changeDisabled"
        />
      </el-form-item>
      <el-form-item label="上传人">
        <el-input v-model="form.uploaderName" disabled />
      </el-form-item>
      <el-form-item label="附件">
        <UploadFile
          ref="uploadRef"
          version="v2"
          need-name
          value-type="string"
          :size-no-limit="true"
          :limit="9999"
          suffix=""
          :disabled="changeDisabled"
          :urls="uploadUrls"
        />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="3"
          maxlength="2000"
          show-word-limit
          :disabled="changeDisabled"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="onClosed">取消</el-button>
      <el-button v-if="type !== 'detail'" type="primary" :loading="loading" @click="save">保存</el-button>
    </template>
  </scDialog>
</template>

<script setup lang="ts">
/**
 * 凭证附件新增 / 编辑 / 详情弹窗（范本 AddEditDialog 变体，含 UploadFile）
 *
 * - props：modelValue、title、type、detail（列表行或 getById 结果）、categoryId（仅 add 必填）
 * - 打开且 modelValue 为真时 initData；关闭时 clearValidate + deleteUnusedImgs（避免 MinIO 孤立临时文件）
 */
import { computed, nextTick, ref, watch } from "vue"
import type { PropType } from "vue"
import { ElNotification } from "element-plus"
import { cloneDeep } from "lodash"
import UploadFile from "@/components/Upload/file/index.vue"
import { useUserStore } from "@/store/modules/user"
import {
  addOriginalVoucherAttachment,
  type OriginalVoucherAttachmentVO,
  updateOriginalVoucherAttachment
} from "@/api/carbonVerificationSupport/originalVoucherAttachment"

const props = defineProps({
  modelValue: Boolean,
  title: String,
  type: {
    type: String as PropType<"add" | "edit" | "detail">,
    default: "add"
  },
  detail: {
    type: Object as PropType<OriginalVoucherAttachmentVO | null>,
    default: null
  },
  categoryId: {
    type: String,
    default: ""
  }
})

const emit = defineEmits(["update:modelValue", "addSuccess", "editSuccess"])

const userStore = useUserStore()
const changeDisabled = computed(() => props.type === "detail")
const formRef = ref()
const uploadRef = ref<InstanceType<typeof UploadFile> | null>(null)
const loading = ref(false)

const form = ref({
  fileName: "",
  belongMonth: "",
  uploaderName: "",
  remark: "",
  categoryId: ""
})

const uploadUrls = ref<string>("")

const rules = {
  fileName: [{ required: true, message: "请输入文件名称", trigger: "blur" }],
  belongMonth: [{ required: true, message: "请选择所属时间", trigger: "change" }]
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
      fileName: "",
      belongMonth: "",
      uploaderName: userStore.username || "",
      remark: "",
      categoryId: props.categoryId || ""
    }
    uploadUrls.value = ""
  } else if (props.detail) {
    const d = cloneDeep(props.detail)
    form.value = {
      fileName: d.fileName || "",
      belongMonth: d.belongMonth || "",
      uploaderName: d.uploaderName || userStore.username || "",
      remark: d.remark || "",
      categoryId: String(d.categoryId ?? "")
    }
    uploadUrls.value = d.attachmentJson || ""
  }
}

function onClosed() {
  formRef.value?.clearValidate()
  uploadRef.value?.deleteUnusedImgs()
  loading.value = false
  emit("update:modelValue", false)
}

async function save() {
  if (loading.value || props.type === "detail") return
  await formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return
    try {
      loading.value = true
      const attachmentJson = (await uploadRef.value?.uploadImgs(false)) as string
      const payload = {
        categoryId: form.value.categoryId,
        fileName: form.value.fileName.trim(),
        belongMonth: (form.value.belongMonth || "").trim(),
        remark: form.value.remark,
        attachmentJson: attachmentJson || undefined
      }
      if (props.type === "add") {
        await addOriginalVoucherAttachment(payload)
        ElNotification.success({ title: "提示", message: "新增成功" })
        emit("addSuccess")
      } else if (props.type === "edit" && props.detail?.id) {
        await updateOriginalVoucherAttachment(String(props.detail.id), payload)
        ElNotification.success({ title: "提示", message: "保存成功" })
        emit("editSuccess")
      }
      onClosed()
    } catch {
      // 全局 http 已提示
    } finally {
      loading.value = false
    }
  })
}
</script>
