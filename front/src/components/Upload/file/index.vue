<script setup lang="ts">
import Add from "@iconify-icons/ep/plus"
import { ref, watch } from "vue"
import { ElNotification } from "element-plus"
import type { UploadFile } from "element-plus"
import { createFormData, getKeyList } from "@pureadmin/utils"
import { uploadImages, UploadResult, getImageDetails } from "@/api-sub/minio/file"

defineOptions({
  name: "UploadFile"
})

const props = defineProps({
  // v1 取的是上传接口返回对象的url，支持needName传参
  // v2 取的是上传接口返回对象的id，更加安全，支持needName传参,支持上传文件全细节
  version: {
    type: String,
    default: "v1"
  },
  // 文件最大个数
  limit: {
    type: Number,
    default: 9
  },
  size: {
    // 大小尺寸限制
    type: Number,
    default: 200
  },
  // 大小尺寸不加限制
  sizeNoLimit: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  suffix: {
    type: String,
    default: "."
  },
  // 已上传服务器文件地址,是一个对象数组的序列化字符串
  urls: String || Object,
  needName: {
    // 开启后的json格式为UploadResult
    type: Boolean,
    default: false
  },
  valueType: {
    // needName为true时生效
    type: String,
    default: "string" // string object
  }
})
const fileList = ref<UploadFile[]>([])

watch(
  () => props.urls,
  async () => {
    // 处理服务器返回的文件地址
    if (props.urls) {
      if (props.version === "v2") {
        let urls = props.urls
        if (props.needName) {
          let obj
          if (props.valueType === "string") {
            obj = JSON.parse(urls)
          } else {
            obj = JSON.parse(JSON.stringify(props.urls))
          }
          urls = obj.map(item => item.url).join(",")
        }
        const obj = await getImageDetails({ imagesIdStr: urls })
        if (obj?.length > 0) {
          fileList.value = obj.map((item, index) => {
            return {
              ...item,
              name: item.fileName,
              uid: index,
              url: item.url,
              documentId: item.documentId,
              status: "success"
            }
          })
        } else {
          fileList.value = []
        }
      } else if (props.version === "v1") {
        if (props.needName) {
          try {
            let obj
            if (props.valueType === "string") {
              obj = JSON.parse(props.urls)
            } else {
              obj = JSON.parse(JSON.stringify(props.urls))
            }
            if (obj.length > 0) {
              fileList.value = obj.map((item, index) => {
                return { name: item.name, uid: index, url: item.url, status: "success" }
              })
            }
          } catch {
            fileList.value = []
          }
        } else {
          fileList.value = props.urls.split(",").map((item, index) => {
            return { name: item, uid: index, url: item, status: "success" }
          })
        }
      }
    } else {
      fileList.value = []
    }
  },
  { immediate: true }
)

/** 上传文件前校验 --- 自定义接口上传，原始的on-before根本不会走  */
const handleBefore = (file?) => {
  if (props.sizeNoLimit) {
    return true
  }
  const isExceed = file.size / 1024 / 1024 > props.size
  if (isExceed) {
    ElNotification.error({
      title: "提示",
      message: `单个文件大小不能超过${props.size}MB`
    })
    return false
  }
  return true
}

// 上传文件时触发，手动执行on-before校验
function handleChange(uploadFile: UploadFile) {
  // 一次会传输多个文件，如果有一个文件没有校验通过会导致其他校验的文件也无法添加进fileList
  if (!handleBefore(uploadFile.raw)) {
    // 校验不通过则删除文件
    // 删除这个没通过校验的文件
    fileList.value = fileList.value.filter(item => item.uid !== uploadFile.uid)
  } else {
    // 校验通过
    fileList.value.push(uploadFile)
  }
}

/** 超出最大上传数时触发 */
const onExceed = () => {
  ElNotification.error({
    title: "提示",
    message: `最多上传${props.limit}个文件，请先删除再上传`
  })
}

/** 预览文件 */
function handlePreview(file: UploadFile) {
  // 只有上传过的有url地址的文件才能预览，缓存的File文件不提供预览
  if (file.url) {
    window.open(file.url)
  }
}

/** 上传文件 */
const uploadImgs = async (required: boolean, tip?: string) => {
  if (!fileList.value || fileList.value.length === 0) {
    required &&
      ElNotification.error({
        title: "提示",
        message: tip != null ? tip : "请先选择文件"
      })
    return Promise.resolve(props.valueType === "string" ? "" : [])
  }

  // 过滤上传过的文件
  const reqFiles = fileList.value.filter(item => item.raw)
  const reqFilesRaw = reqFiles.map(file => ({ raw: file.raw }))
  // v1取url v2取documentId
  const key = props.version === "v2" ? "documentId" : "url"
  // 有需要上传的文件
  if (reqFiles.length > 0) {
    const formData = createFormData({
      file: reqFilesRaw
    })
    const res: UploadResult[] = await uploadImages(formData)
    const arr = []
    fileList.value.forEach(file => {
      if (!file.raw) {
        // 已上传的文件
        if (props.needName) {
          arr.push({ ...file, url: file[key] })
        } else {
          arr.push(file[key])
        }
      } else {
        // 本次上传的文件
        const index = reqFiles.findIndex(item => item.uid === file.uid)
        if (index !== -1) {
          if (props.needName) {
            arr.push({
              ...res[index],
              name: res[index].fileName,
              url: res[index][key]
            })
          } else {
            arr.push(res[index][key])
          }
        }
      }
    })
    if (props.needName) {
      if (props.valueType === "string") {
        return JSON.stringify(arr)
      } else {
        return JSON.parse(JSON.stringify(arr))
      }
    } else {
      return arr.join(",")
    }
  } else {
    // 无待上传的文件,但是也可能被删除了一些，所以不能只能用props.urls
    if (props.needName) {
      const temp = fileList.value.map(file => {
        return { ...file, url: file[key] }
      })
      if (props.valueType === "string") {
        return JSON.stringify(temp)
      } else {
        return JSON.parse(JSON.stringify(temp))
      }
    } else {
      return getKeyList(fileList.value, key).join(",")
    }
  }
}

// 弹窗关闭的时候有些文件未被删除就清空文件队列
function deleteUnusedImgs() {
  if (!props.urls) {
    fileList.value = []
  }
}

defineExpose({ uploadImgs, deleteUnusedImgs, fileList })
</script>

<template>
  <el-upload
    v-model:file-list="fileList"
    :disabled="disabled"
    multiple
    class="pure-upload-file"
    :class="{ 'pure-upload-disabled': disabled }"
    :accept="suffix"
    :auto-upload="false"
    :limit="props.limit"
    :on-exceed="onExceed"
    :on-change="handleChange"
    :on-preview="handlePreview"
  >
    <slot>
      <div class="upload-add">
        <IconifyIconOffline :icon="Add" class="upload-add-icon" />
        <span class="upload-add-text">上传附件</span>
      </div>
    </slot>
  </el-upload>
</template>

<style lang="scss">
.pure-upload-file {
  width: 100%;
  .el-upload--text {
    width: 100%;
  }
  .upload-add {
    display: flex;
    width: 100%;
    height: 32px;
    align-items: center;
    justify-content: center;
    background-color: #fff;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    .upload-add-icon {
      font-size: 14px;
    }
    .upload-add-text {
      font-size: 14px;
    }
  }
  .el-upload-list__item {
    margin-top: 8px;
  }
}

// 查看情况下不展示加号
.pure-upload-disabled {
  .upload-add {
    background-color: #f5f7fa;
    cursor: no-drop;
    .upload-add-text {
      color: #c0c4cc;
    }
    .upload-add-icon {
      color: #c0c4cc;
    }
  }
}
</style>
