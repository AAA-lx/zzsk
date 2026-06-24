<script setup lang="ts">
import Add from "@iconify-icons/ep/plus"
import Eye from "@iconify-icons/ri/eye-line"
import Delete from "@iconify-icons/ri/delete-bin-7-line"
import Close from "@iconify-icons/ep/circle-close"
import { computed, ref, watch, onMounted } from "vue"
import { ElNotification } from "element-plus"
import Sortable from "sortablejs"
import type { UploadFile } from "element-plus"
import { createFormData, getKeyList } from "@pureadmin/utils"
import { uploadImages, UploadResult, getImageDetails } from "@/api-sub/minio/file"

defineOptions({
  name: "UploadImg"
})

const props = defineProps({
  // v1 取的是上传接口返回对象的url，支持needName传参
  // v2 取的是上传接口返回对象的id，更加安全，支持needName传参
  version: {
    type: String,
    default: "v1"
  },
  // 兼容因ios的webview插入了额外的input组件，导致图片上传和pdf上传组件数据相串
  id: {
    // 非web端一定要填id
    type: String,
    default: ""
  },
  // 图片最大个数
  limit: {
    type: Number,
    default: 9
  },
  size: {
    // 大小尺寸限制
    type: Number,
    default: 20
  },
  disabled: {
    type: Boolean,
    default: false
  },
  uploadType: {
    type: String as PropType<"all" | "camera">,
    default: "camera"
  },
  // 已上传服务器图片地址,逗号分隔
  urls: String,
  needName: {
    type: Boolean,
    default: false
  },
  accept: {
    type: String,
    default: "image/*,video/*"
  },
  valueType: {
    // needName为true时生效
    type: String,
    default: "string" // string object
  }
})
const fileList = ref<UploadFile[]>([])
const urlList = computed(() => getKeyList(fileList.value, "url"))

watch(
  () => props.urls,
  async () => {
    // console.log("props.urls", props.urls)
    // 处理服务器返回的图片地址
    if (props.urls && props.urls.length > 0) {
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
        if (obj.length > 0) {
          fileList.value = obj.map((item, index) => {
            return {
              name: item.fileName,
              uid: index,
              url: item.url,
              documentId: item.documentId,
              status: "success"
            }
          })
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
const handleBefore = file => {
  const isExceed = file.size / 1024 / 1024 > props.size
  if (isExceed) {
    ElNotification.error({
      title: "提示",
      message: `单个图片大小不能超过${props.size}MB`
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
    message: `最多上传${props.limit}张图片，请先删除再上传`
  })
}
const getUploadItem = () => document.querySelectorAll("#pure-upload-item")
/** 缩略图拖拽排序 */
const imgDrop = uid => {
  const CLASSNAME = "el-upload-list"
  const _curIndex = fileList.value.findIndex(img => img.uid === uid)
  getUploadItem()?.[_curIndex]?.classList?.add(`${CLASSNAME}__item-actions`)
  const wrapper: HTMLElement = document.querySelector(`.${CLASSNAME}`)
  Sortable.create(wrapper, {
    handle: `.${CLASSNAME}__item`,
    onEnd: ({ newIndex, oldIndex }) => {
      const oldFile = fileList.value[oldIndex]
      fileList.value.splice(oldIndex, 1)
      fileList.value.splice(newIndex, 0, oldFile)
      // fix: https://github.com/SortableJS/Sortable/issues/232 (firefox is ok, but chromium is bad. see https://bugs.chromium.org/p/chromium/issues/detail?id=410328)
      getUploadItem().forEach(ele => {
        ele.classList.remove(`${CLASSNAME}__item-actions`)
      })
    }
  })
}
/** 移除上传的文件 */
const handleRemove = (file: UploadFile) => {
  if (props.disabled) return
  fileList.value.splice(
    fileList.value.findIndex(img => img.uid === file.uid),
    1
  )
}

const curOpenImgIndex = ref(0)
const dialogVisible = ref(false)
/** 大图预览 */
const handlePictureCardPreview = (file: UploadFile) => {
  if (isVideo(file)) {
    window.open(file.url)
    return
  } else {
    curOpenImgIndex.value = fileList.value.findIndex(img => img.uid === file.uid)
    dialogVisible.value = true
  }
}

/** 上传图片 */
const uploadImgs = async (required: boolean, tip?: string) => {
  if (!fileList.value || fileList.value.length === 0) {
    required &&
      ElNotification.error({
        title: "提示",
        message: tip != null ? tip : "请先选择图片"
      })
    return Promise.resolve(props.valueType === "string" ? "" : [])
  }

  // 过滤上传过的图片
  const reqImgs = fileList.value.filter(item => item.raw)
  const reqImgsRaw = reqImgs.map(file => ({ raw: file.raw }))
  // v1取url v2取documentId
  const key = props.version === "v2" ? "documentId" : "url"
  // 有需要上传的图片
  if (reqImgs.length > 0) {
    const formData = createFormData({
      file: reqImgsRaw
    })
    const res: UploadResult[] = await uploadImages(formData)
    const arr = []
    fileList.value.forEach(file => {
      // 已上传的图片
      if (!file.raw) {
        if (props.needName) {
          arr.push({ name: file.name, url: file[key] })
        } else {
          arr.push(file[key])
        }
      } else {
        // 本次上传的图片
        const index = reqImgs.findIndex(item => item.uid === file.uid)
        if (index !== -1) {
          if (props.needName) {
            arr.push({ name: res[index].fileName, url: res[index][key] })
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
    // 无待上传的图片,但是也可能被删除了一些，所以不能只能用props.urls
    if (props.needName) {
      const temp = fileList.value.map(file => {
        return { name: file.name, url: file[key] }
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

// 弹窗关闭的时候有些图片未被删除就清空图片队列
function deleteUnusedImgs() {
  if (!props.urls) {
    fileList.value = []
  }
}

defineExpose({ uploadImgs, deleteUnusedImgs, fileList })

onMounted(() => {
  // 根据id查询input组件，避免异常（例如，上传pdf导致图片组件的fileList被插入了异外值）
  if (props.id) {
    const input = document.querySelector("#" + props.id)
    input.addEventListener("change", function (e: any) {
      const file = e.target.files[0]
      const reader = new FileReader()
      reader.onload = function (e) {
        fileList.value.push({
          name: file.name,
          raw: file,
          status: "ready",
          uid: Date.now(),
          url: e.target.result as string
        })
      }
      reader.readAsDataURL(file)
    })
  }
})
const inputUpload = ref()
function getDeviceType() {
  const userAgent = navigator.userAgent
  if (/iPhone|iPod|iPad/.test(userAgent)) {
    return "iPhone"
  } else if (/Android/.test(userAgent)) {
    return "Android"
  } else {
    return "Other"
  }
}

function handleClick(e) {
  if (props.uploadType === "all") {
    return
  } else {
    const brand = getDeviceType()
    if (brand === "iPhone") {
      if (props.disabled) return
      inputUpload.value?.click()
      e.stopPropagation()
    } else {
      return
    }
  }
}

const is_app = ref(!!window.dsBridge)

/** 根据文件名称后缀判断是不是视频 */
function isVideo(file: any) {
  const name = file.name
  const suffix = name.substring(name.lastIndexOf(".") + 1).toLowerCase()
  return ["mp4", "mov", "avi", "rmvb", "flv", "wmv"].includes(suffix)
}
</script>

<template>
  <div>
    <input
      :id="props.id"
      ref="inputUpload"
      type="file"
      accept="image/jpeg,image/png,image/gif"
      capture
      style="position: absolute; top: -9999px; left: -9999px"
    />
  </div>
  <el-upload
    v-model:file-list="fileList"
    :disabled="disabled"
    multiple
    class="pure-upload-img"
    :class="{ 'pure-upload-disabled': disabled }"
    list-type="picture-card"
    :accept="props.accept"
    :auto-upload="false"
    :limit="props.limit"
    :on-exceed="onExceed"
    :on-change="handleChange"
  >
    <div class="flex justify-center items-center w-full h-full" @click="handleClick">
      <IconifyIconOffline :icon="Add" width="30" />
    </div>
    <template #file="{ file }">
      <div v-if="!is_app" class="w-full h-full">
        <div @mouseenter.stop="imgDrop(file.uid)" class="relative w-full h-full">
          <video
            :src="file.url"
            class="w-full h-full"
            v-if="isVideo(file)"
            crossorigin="anonymous"
          />
          <img
            class="el-upload-list__item-thumbnail select-none"
            :src="file.url"
            v-else
            crossorigin="anonymous"
          />
          <span
            id="pure-upload-item"
            :class="['el-upload-list__item-actions', fileList.length > 1 && '!cursor-move']"
          >
            <span
              title="查看"
              class="hover:text-primary"
              @click.stop="handlePictureCardPreview(file)"
            >
              <IconifyIconOffline :icon="Eye" class="hover:scale-125 duration-100" />
            </span>
            <span
              class="el-upload-list__item-delete"
              @click.stop="handleRemove(file)"
              v-show="!disabled"
            >
              <span title="移除" class="hover:text-[var(--el-color-danger)]">
                <IconifyIconOffline :icon="Delete" class="hover:scale-125 duration-100" />
              </span>
            </span>
          </span>
        </div>
      </div>
      <div v-else class="relative w-full h-full">
        <img
          class="el-upload-list__item-thumbnail select-none"
          :src="file.url"
          @click.stop="handlePictureCardPreview(file)"
          crossorigin="anonymous"
        />
        <span class="absolute top-0 right-0" @click.stop="handleRemove(file)" v-show="!disabled">
          <IconifyIconOffline :icon="Close" class="text-red-500 text-lg" width="30" />
        </span>
      </div>
    </template>
  </el-upload>

  <!-- 有时文档没写并不代表没有，多看源码好处多多😝 https://github.com/element-plus/element-plus/tree/dev/packages/components/image-viewer/src （emm...这让我想起刚开始写这个项目时，很多东西只有英文或者没有文档，需要看源码时，想笑🥹。那些美好时光都给这些坑了，giao） -->
  <el-image-viewer
    v-if="dialogVisible"
    :initialIndex="curOpenImgIndex"
    :url-list="urlList"
    :zoom-rate="1.2"
    :teleported="true"
    @close="dialogVisible = false"
    @switch="index => (curOpenImgIndex = index)"
  />
</template>

<style lang="scss" scoped>
.el-upload-list--picture-card .el-upload-list__item-thumbnail {
  object-fit: cover;
}
:deep(.el-upload-dragger) {
  background-color: transparent;
  border: none;
  width: 100%;
  height: 100%;
}

// 查看情况下不展示加号
.pure-upload-disabled {
  :deep(.el-upload--picture-card) {
    display: none;
  }
}

.img-name {
  position: absolute;
  bottom: 80px;
  left: 50%;
  z-index: 4000;
  padding: 5px 23px;
  background-color: var(--el-text-color-regular);
  border-radius: 22px;
  transform: translateX(-50%);

  /** 将下面的 left: 50%; bottom: 80px; transform: translateX(-50%); 注释掉
   *  解开下面 left: 40px; top: 40px; 注释，体验不一样的感觉。啊？还是差强人意，自己调整位置吧🥹
   */
  // left: 40px;
  // top: 40px;
}
</style>
