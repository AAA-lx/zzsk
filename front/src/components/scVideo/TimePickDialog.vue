<template>
  <el-dialog :modelValue="modelValue" width="500px" draggable title="录播时间选择" @closed="back">
    <el-date-picker
      v-model="currentTime"
      type="datetimerange"
      start-placeholder="录像开始时间"
      end-placeholder="录像结束时间"
      format="YYYY-MM-DD HH:mm:ss"
      value-format="YYYY-MM-DD HH:mm:ss"
      class="!w-full"
    />
    <template #footer>
      <el-button @click="back">取消</el-button>
      <el-button type="primary" @click="submit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import {} from "@/api/"
import { ref } from "vue"
defineOptions({
  name: "TimePickDialog"
})
defineProps({
  modelValue: Boolean // 控制弹窗显示
})
const emit = defineEmits(["update:modelValue", "confirm"])
// 关闭弹框
const back = () => {
  emit("update:modelValue", false)
}
const currentTime = ref()
const submit = async () => {
  emit("confirm", currentTime.value)
  back()
}
</script>

<style lang="scss" scoped></style>
