<script setup lang="ts">
import "@wangeditor/editor/dist/css/style.css"
import { Editor, Toolbar } from "@wangeditor/editor-for-vue"
import { onBeforeUnmount, ref, shallowRef, watch, nextTick } from "vue"
defineOptions({
  name: "scRichText"
})
const props = defineProps({
  modelValue: {
    type: String,
    default: ""
  },
  disabled: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(["update:modelValue"])
const mode = "default"
const textRef = ref()
const editorRef = shallowRef() // 编辑器实例，必须用 shallowRef
const valueHtml = ref("") // 内容 HTML

watch(
  () => props.modelValue,
  val => {
    if (val) {
      valueHtml.value = val
    } else {
      valueHtml.value = ""
    }
  },
  { immediate: true }
)
watch(valueHtml, () => {
  emit("update:modelValue", valueHtml.value)
})
watch(
  () => props.disabled,
  () => {
    if (props.disabled) {
      nextTick(() => {
        editorRef.value.disable()
      })
    } else {
      nextTick(() => {
        editorRef.value.enable()
      })
    }
  },
  {
    immediate: true
  }
)

const authorized = sessionStorage.getItem("authorized-token")
const obj = JSON.parse(authorized)
const token = "Bearer " + obj.accessToken
const toolbarConfig: any = { excludeKeys: "group-video,fullScreen" }
const editorConfig = {
  placeholder: "请输入内容...",
  MENU_CONF: {
    uploadImage: {
      server: import.meta.env.VITE_API_BASEURL + "/zhyinfo-minio/api/v1/document/uploadFiles",
      headers: {
        Authorization: token
      },
      fieldName: "file",
      methods: "post",
      metaWithUrl: true,
      onSuccess(file, res) {
        console.log(`${file.name} 上传成功`, res)
      },
      customInsert(res, insertFn) {
        console.log(res)
        insertFn(res.data[0].url)
      }
    }
  }
}

const handleCreated = editor => {
  // 记录 editor 实例，重要！
  editorRef.value = Object.seal(editor)
}

// 组件销毁时，也及时销毁编辑器
onBeforeUnmount(() => {
  const editor = editorRef.value
  if (editor == null) return
  editor.destroy()
})

const getEditText = () => {
  return editorRef.value.getText()
}

defineExpose({
  getEditText
})
</script>

<template>
  <div class="wangeditor">
    <Toolbar
      :editor="editorRef"
      :defaultConfig="toolbarConfig"
      :mode="mode"
      style="border-bottom: 1px solid #ccc"
    />
    <Editor
      ref="textRef"
      v-model="valueHtml"
      :defaultConfig="editorConfig"
      :mode="mode"
      style="height: 550px; overflow-y: hidden"
      @onCreated="handleCreated"
    />
  </div>
</template>

<style lang="scss">
.wangeditor {
  box-shadow: 0 0 0 1px var(--el-input-border-color, var(--el-border-color)) inset;
  border: 1px solid var(--el-input-border-color, var(--el-border-color));
  border-radius: var(--el-input-border-radius, var(--el-border-radius-base));
  padding: 10px;
}
</style>
