<template>
  <el-select v-bind="$attrs" class="scSelect" v-model="currentValue">
    <template v-if="typeof props.options === 'number'">
      <el-option v-for="item in props.options" :key="item" :label="item" :value="item" />
    </template>
    <template v-else>
      <el-option
        v-for="item in distStore"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </template>
  </el-select>
</template>
<script lang="ts" setup>
defineOptions({ name: "ScSelect" })
import { ref, watch, PropType } from "vue"
import { getDictType, OptionsResult } from "@/api-sub/system/dictionary"

const props = defineProps({
  modelValue: String || Number || Array,
  options: (Array as PropType<OptionsResult[]>) || Number,
  dist: String
})
const emit = defineEmits(["update:modelValue", "selectChange"])
const currentValue = ref(props.modelValue)

const distStore = ref<OptionsResult[]>([])
watch(
  () => props.options,
  () => {
    if (!props.dist) {
      distStore.value = props.options as OptionsResult[]
    }
  },
  { immediate: true, deep: true }
)
watch(
  () => props.dist,
  value => {
    if (value) {
      getDictType({ typeCode: value }).then(res => {
        distStore.value = res
      })
    }
  },
  { immediate: true }
)

watch(
  () => props.modelValue,
  newVal => {
    currentValue.value = newVal
  },
  { immediate: true }
)

watch(
  () => currentValue.value,
  newVal => {
    emit("update:modelValue", newVal)
    const find = distStore.value.find(item => item.value === newVal)
    find && emit("selectChange", find)
  }
)
</script>
<style lang="scss" scoped>
.scSelect {
}
</style>
