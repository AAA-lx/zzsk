<script setup lang="ts">
import Motion from "./utils/motion"
import { useRouter, useRoute } from "vue-router"
import { loginRules } from "./utils/rule"
import type { FormInstance } from "element-plus"
import { useLayout } from "@/layout/hooks/useLayout"
import { useUserStoreHook } from "@/store/modules/user"
import { initRouter } from "@/router/utils"
import { RESERVOIR_PLATFORM_HOME } from "@/router/modules/remaining"
import { ref, reactive, onMounted, onBeforeUnmount, watch, nextTick } from "vue"
import { getToken } from "@/utils/auth"
import { captcha, CaptchaResult } from "@/api-sub/system/auth"
import { ElMessage } from "element-plus"
import { authLoginDing, authLoginDingKey } from "@/api/dingding"
import { getPlatformUrl } from "@/api-sub/system/auth"
defineOptions({
  name: "Login"
})
const router = useRouter()
const ruleFormRef = ref<FormInstance>()

const { initStorage } = useLayout()
initStorage()

const ruleForm = reactive({
  username: "",
  password: "",
  verifyCode: ""
})
const can_submit = ref(true)
const onLogin = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  if (!can_submit.value) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      can_submit.value = false
      const userData = {
        grantType: "captcha",
        username: ruleForm.username,
        password: ruleForm.password,
        // password: crypto.AES.encrypt(ruleForm.password, "odjn@hak&u%#wkdu")
        verifyCodeKey: captchaInfo.verifyCodeKey,
        verifyCode: ruleForm.verifyCode
      }
      const config = {
        headers: {
          "X-TENANT-CODE": "000000"
        },
        auth: {
          username: "admin",
          password: "123456"
        }
      }
      useUserStoreHook()
        .loginByUsername(userData, config)
        .then(() => {
          // 初始化路由
          initRouter().then(() => {
            router.push(RESERVOIR_PLATFORM_HOME)
            ElMessage.success("登录成功")
          })
        })
        .catch(() => {
          // 刷新验证码
          getCaptcha()
          can_submit.value = true
        })
    } else {
      return fields
    }
  })
}

const capchaBase64 = ref("")
let captchaInfo: CaptchaResult = {
  captchaImgBase64: "",
  verifyCodeKey: ""
}
const getCaptcha = async () => {
  captchaInfo = await captcha()
  capchaBase64.value = captchaInfo.captchaImgBase64
}

/** 使用公共函数，避免`removeEventListener`失效 */
function onkeypress({ code }: KeyboardEvent) {
  if (code === "Enter") {
    onLogin(ruleFormRef.value)
  }
}

onMounted(() => {
  window.document.addEventListener("keypress", onkeypress)
  getCaptcha()
  initDingDing()
})

onBeforeUnmount(() => {
  window.document.removeEventListener("keypress", onkeypress)
})

//钉钉登录
const loginMethod = ref(1) //1钉钉二维码登录 2 钉钉快捷登录 3账号密码登录
const clickMethod = type => {
  loginMethod.value = type
  if (type == 1) {
    nextTick(() => {
      initDingDing()
    })
  } else if (type == 2) {
    onLoginDingDing()
  }
}

const onLoginDingDing = async () => {
  const res = await authLoginDing(0)
  window.location.replace(res)
}

//初始化钉钉
const initDingDing = () => {
  // STEP3：在需要的时候，调用 window.DTFrameLogin 方法构造登录二维码，并处理登录成功或失败的回调。
  window.DTFrameLogin(
    {
      id: "dingding",
      width: 300,
      height: 300
    },
    {
      redirect_uri: encodeURIComponent(
        "https://zycrm.zhyinfo.cn:1994/api/zhyinfo-auth/auth/dingTalk/crm/callback"
      ), // 刚才配置的重定向地址
      client_id: "dingbjlwjewiowblxwtx", // client_id在创建的应用基本信息->凭证与基础信息中可以找到
      scope: "openid", // 固定值
      response_type: "code", // 固定值
      // state: 'xxxxxxxxx', // 这里的state可以不传，如果传了会在loginResult中拿到一样的值
      prompt: "consent" // 固定值
    },
    loginResult => {
      console.log("登录成功--->", loginResult)
      const { redirectUrl, authCode, state } = loginResult
      // 这里可以直接进行重定向
      window.location.href = redirectUrl
      // 也可以在不跳转页面的情况下，使用code进行授权
      // 根据authCode获取用户信息和token 这里可以让你们的后端提供auth接口，也可以参考下面我使用nestjs搭建的一个简单的服务端示例
      // axios.get('http://localhost:3000/auth', { params: { authCode } }).then((res) => {
      //   console.log(res)
      //   // router.push('/index')
      // })
    },
    errorMsg => {
      // 这里一般需要展示登录失败的具体原因,可以使用toast等轻提示
      console.error(`errorMsg of errorCbk: ${errorMsg}`)
    }
  )
}
</script>

<template>
  <div class="select-none">
    <div class="login-container">
      <div class="login-box">
        <div class="login-form" style="position: relative">
          <Motion>
            <h2 class="outline-none">{{ loginMethod == 1 ? "钉钉扫码登录" : "用户登录" }}</h2>
          </Motion>
          <Motion v-if="loginMethod == 1">
            <div id="dingding" style="display: flex; justify-content: center" />
          </Motion>
          <Motion v-else-if="loginMethod == 3">
            <el-form ref="ruleFormRef" :model="ruleForm" :rules="loginRules" size="large">
              <Motion :delay="100">
                <el-form-item
                  :rules="[
                    {
                      required: true,
                      message: '请输入账号',
                      trigger: 'blur'
                    }
                  ]"
                  prop="username"
                >
                  <el-input v-model="ruleForm.username" placeholder="账号">
                    <template #prepend>
                      <img src="@/assets/login/user.png" style="width: 22px; height: 22px" />
                    </template>
                  </el-input>
                </el-form-item>
              </Motion>

              <Motion :delay="150">
                <el-form-item prop="password">
                  <el-input show-password v-model="ruleForm.password" placeholder="密码">
                    <template #prepend>
                      <img src="@/assets/login/password.png" style="width: 22px; height: 22px" />
                    </template>
                  </el-input>
                </el-form-item>
              </Motion>

              <Motion :delay="200">
                <el-form-item prop="verifyCode">
                  <el-input v-model="ruleForm.verifyCode" placeholder="验证码">
                    <template #prepend>
                      <img src="@/assets/login/code.png" style="width: 22px; height: 22px" />
                    </template>
                    <template #append>
                      <el-image
                        @click="getCaptcha"
                        style="height: 50px; width: 130px; padding: 1px"
                        :src="capchaBase64"
                        fit="fill"
                      />
                    </template>
                  </el-input>
                </el-form-item>
              </Motion>

              <Motion :delay="250">
                <el-button
                  class="w-full mt-4"
                  style="height: 50px"
                  size="default"
                  type="primary"
                  @click="onLogin(ruleFormRef)"
                >
                  登录
                </el-button>
              </Motion>
            </el-form>
          </Motion>
          <el-divider>登录方式</el-divider>
          <div
            style="
              width: 100%;
              display: flex;
              justify-content: center;
              gap: 40px;
              margin-bottom: 20px;
            "
          >
            <div>
              <img
                src="@/assets/code.png"
                alt="钉钉扫码"
                style="width: 30px; height: 30px"
                @click="clickMethod(1)"
              />
            </div>
            <div>
              <img
                src="@/assets/ding.png"
                alt="钉钉快捷登录"
                style="width: 30px; height: 30px"
                @click="clickMethod(2)"
              />
            </div>
            <div>
              <img
                src="@/assets/account.png"
                alt="账号密码登录"
                style="width: 30px; height: 30px"
                @click="clickMethod(3)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import url("@/style/login.css");
</style>

<style lang="scss" scoped>
:deep(.el-input-group__append, .el-input-group__prepend) {
  padding: 0;
}

:deep(.el-input-group__prepend) {
  background-color: #fafafa;
  border-radius: 0;
  box-shadow: none;
}

:deep(.el-input__wrapper) {
  background-color: #fafafa;
  border-radius: 0;
  position: relative;
  box-shadow: none;
}
:deep(.el-input__wrapper::before) {
  content: "";
  position: absolute;
  left: -1px;
  top: 14px;
  height: 22px;
  width: 1px;
  background-color: #e0e0e0;
}

:deep(.el-form-item__content .el-input-group) {
  height: 50px;
  border: 1px solid #e0e0e0;
}

.select-none {
  background: url("@/assets/login/login_bg.png") no-repeat;
  height: 100%;
  width: 100%;
  /*把背景图片放大到适合元素容器的尺寸，图片比例不变*/
  background-size: cover;
  position: absolute;
  left: 0;
  top: 0;
}
</style>
