<template>
  <el-row :gutter="10" style="width: 100%">
    <el-col :span="10">
      <el-form-item prop="longitude">
        <el-input
          v-model="form.longitude"
          placeholder="请输入经度"
          :disabled="disabled"
          @change="change(1)"
        />
      </el-form-item>
    </el-col>
    <el-col :span="10">
      <el-form-item prop="latitude">
        <el-input
          v-model="form.latitude"
          placeholder="请输入纬度"
          :disabled="disabled"
          @change="change(2)"
        />
      </el-form-item>
    </el-col>
    <el-col :span="4">
      <el-button
        @click="getPointsDialog = true"
        :disabled="disabled"
        style="width: 100%"
        type="primary"
      >
        定位
      </el-button>
    </el-col>
  </el-row>
  <PickPointsDialog
    v-model="getPointsDialog"
    v-model:longitude="form.longitude"
    v-model:latitude="form.latitude"
    :disabled="disabled"
    @pickOk="pickOk"
  />
</template>
<script lang="ts" setup>
import { ref, watch } from "vue"
import PickPointsDialog from "./components/PickPointsDialog.vue"

const props = defineProps({
  longitude: String,
  latitude: String,
  disabled: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(["update:longitude", "update:latitude"])
const getPointsDialog = ref(false)
const form = ref({})
watch(
  () => props.longitude,
  value => {
    form.value.longitude = value
  },
  { immediate: true }
)
watch(
  () => props.latitude,
  value => {
    form.value.latitude = value
  },
  { immediate: true }
)

const change = type => {
  if (type === 1) {
    emit("update:longitude", form.value.longitude)
  } else {
    emit("update:latitude", form.value.latitude)
  }
}
// 坐标系
const pickOk = () => {
  emit("update:longitude", form.value.longitude)
  emit("update:latitude", form.value.latitude)
}

const clearLoc = () => {
  form.value = {}
}

defineExpose({ clearLoc })
</script>
<style lang="scss" scoped>
.scSelect {
}
</style>
