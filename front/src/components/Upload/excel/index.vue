<script setup lang="ts">
defineOptions({
  name: "UploadExcel"
})
const props = defineProps({
  prefix: {
    type: String,
    default: "/zhyinfo-agricultural-pollution/api/v1/agpStationBase"
  },
  path: {
    type: String,
    default: "dataImport" // 文件上传路径
  },
  buttonText: {
    type: String,
    default: "导入"
  }
})
const emit = defineEmits(["success", "error"])
import { reactive, ref } from "vue"
import { baseUrlApi } from "@/api/index"
import { Upload } from "@element-plus/icons-vue"
import type { UploadUserFile } from "element-plus"
import { getToken, formatToken } from "@/utils/auth"
import { ElNotification } from "element-plus"
const data = getToken()
const headers = reactive({ Authorization: "" })
if (data) {
  headers.Authorization = formatToken(data.accessToken)
}

const uploadUrl = ref(baseUrlApi(`${props.prefix}/${props.path}`))

const fileList = ref<UploadUserFile[]>([])

function handleUploadSuccess(response, _file, _fileList) {
  console.log(response)
  ElNotification.success(response.data)
  emit("success", response)
  // 上传完之后清空文件列表，否则无法触发同名表格多次上传
  fileList.value = []
}

function handleUploadError(error, _file, _fileList) {
  try {
    const obj = JSON.parse(error.message)
    ElNotification.error(obj.msg)
  } catch {
    ElNotification.error(error.message)
  }
  emit("error", error.message)
  // 上传完之后清空文件列表，否则无法触发同名表格多次上传
  fileList.value = []
}
</script>

<template>
  <el-upload
    v-model:file-list="fileList"
    class="inline-block mx-3"
    :action="uploadUrl"
    :limit="1"
    :show-file-list="false"
    :headers="headers"
    @success="handleUploadSuccess"
    @error="handleUploadError"
  >
    <el-button :icon="Upload" type="primary">{{ buttonText }}</el-button>
  </el-upload>
</template>

<style lang="scss" scoped></style>
