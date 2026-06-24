<template>
  <div />
</template>

<script lang="ts" setup>
import { watch } from "vue"
import { useRoute, useRouter } from "vue-router"
import { authLoginDingKey } from "@/api/dingding"
import { useUserStoreHook } from "@/store/modules/user"
import { initRouter } from "@/router/utils"
import { RESERVOIR_PLATFORM_HOME } from "@/router/modules/remaining"
import { ElMessage } from "element-plus"
defineOptions({
  name: "DingDingRedirect"
})
const route = useRoute()
const router = useRouter()
const getQueryString = name => {
  const list = window.location.href.split("?")
  const reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)", "i")
  if (list.length >= 2) {
    const r = list[1].match(reg)
    if (r != null) {
      return unescape(r[2])
    }
  }
  return null
}

watch(
  route,
  async () => {
    const key = getQueryString("key")
    if (key) {
      const res = await authLoginDingKey(key)
      useUserStoreHook()
        .dingdingLogin(res)
        .then(() => {
          // 初始化路由
          initRouter().then(() => {
            router.push(RESERVOIR_PLATFORM_HOME)
            // ElMessage.success("登录成功")
          })
        })
        .catch(() => {
          // 刷新验证码
          ElMessage.error("登录失败")
        })
    }
  },
  {
    immediate: true
  }
)
</script>
