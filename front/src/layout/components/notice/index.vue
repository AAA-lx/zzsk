<script setup lang="ts">
import { openLink, useGlobal } from "@pureadmin/utils"

const { $config } = useGlobal<GlobalPropertiesApi>()
const clickGw = () => {
  // 跳转官网前端
  openLink($config.FrontUrl)
}
</script>

<template>
  <div style="margin: 0 20px; cursor: pointer" @click="clickGw">
    <div class="flex-c">
      <img src="/logo_blue.png" class="w-[30px] h-[30px]" />
      中盈官网
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
