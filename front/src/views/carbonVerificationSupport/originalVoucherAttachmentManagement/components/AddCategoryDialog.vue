<template>
  <scDialog
    :modelValue="modelValue"
    draggable
    :title="'新增凭证分类'"
    width="480"
    :show-fullscreen="false"
    @closed="onClosed"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-form-item label="凭证名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入分类名称" maxlength="200" show-word-limit />
      </el-form-item>
      <el-form-item label="排序" prop="sortOrder">
        <el-input-number v-model="form.sortOrder" :min="0" :max="999999" class="!w-full" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="onClosed">取消</el-button>
      <el-button type="primary" :loading="loading" @click="save">保存</el-button>
    </template>
  </scDialog>
</template>

<script setup lang="ts">
/**
 * 左侧凭证分类「仅新增」弹窗（本页独占子组件）
 *
 * - 打开时重置表单；关闭时 clearValidate，避免校验红字残留
 */
import { ref, watch } from "vue"
import { ElNotification } from "element-plus"
import { addOriginalVoucherCategory } from "@/api/carbonVerificationSupport/originalVoucherAttachment"

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: "update:modelValue", v: boolean): void
  (e: "success"): void
}>()

const formRef = ref()
const loading = ref(false)
const form = ref({
  name: "",
  sortOrder: 0
})

const rules = {
  name: [{ required: true, message: "请输入凭证名称", trigger: "blur" }],
  sortOrder: [{ required: true, message: "请输入排序", trigger: "change" }]
}

watch(
  () => props.modelValue,
  v => {
    if (v) {
      form.value = { name: "", sortOrder: 0 }
    }
  },
  { immediate: true }
)

function onClosed() {
  formRef.value?.clearValidate()
  loading.value = false
  emit("update:modelValue", false)
}

async function save() {
  if (loading.value) return
  await formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return
    try {
      loading.value = true
      await addOriginalVoucherCategory({
        name: form.value.name.trim(),
        sortOrder: form.value.sortOrder ?? 0
      })
      ElNotification.success({ title: "提示", message: "保存成功" })
      emit("success")
      onClosed()
    } catch {
      // http 层已提示
    } finally {
      loading.value = false
    }
  })
}
</script>
