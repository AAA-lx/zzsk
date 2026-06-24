<template>
  <div>
    <el-alert
      title="密码更新成功后，您将被重定向到登录页面，您可以使用新密码重新登录。"
      type="info"
      show-icon
      style="margin-bottom: 15px"
    />
    <el-form ref="form" :model="form" :rules="rules" label-width="120px" style="margin-top: 20px">
      <el-form-item label="新密码" prop="newPassword">
        <el-input
          v-model="form.newPassword"
          type="password"
          show-password
          placeholder="请输入新密码"
        />
        <sc-password-strength v-model="form.newPassword" />
        <div class="el-form-item-msg">密码必须包含数字、大小写字母、特殊字符，且必须8到18位</div>
      </el-form-item>
      <el-form-item label="确认新密码" prop="confirmNewPassword">
        <el-input
          v-model="form.confirmNewPassword"
          type="password"
          show-password
          placeholder="请再次输入新密码"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="save">保存密码</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import scPasswordStrength from "@/components/scPasswordStrength/index.vue"
import { useUserStoreHook } from "@/store/modules/user"
import { password } from "@/api-sub/system/user"
import { ElMessage } from "element-plus"

/** 密码正则（密码格式应为8-18位数字、字母、符号的任意两种组合） */
const REGEXP_PWD = /^(?=.*\d)(?=.*[a-zA-Z])(?=.*[^\da-zA-Z\s]).{8,18}$/
export default {
  components: {
    scPasswordStrength
  },
  data() {
    return {
      form: {
        newPassword: "",
        confirmNewPassword: ""
      },
      rules: {
        newPassword: [{ required: true, message: "请输入新密码" }],
        confirmNewPassword: [
          { required: true, message: "请再次输入新密码" },
          {
            validator: (rule, value, callback) => {
              if (value !== this.form.newPassword) {
                callback(new Error("两次输入密码不一致"))
              } else if (!REGEXP_PWD.test(value)) {
                callback(new Error("密码必须包含数字、大小写字母、特殊字符，且必须8到18位"))
              } else {
                callback()
              }
            }
          }
        ]
      }
    }
  },
  methods: {
    save() {
      this.$refs.form.validate(async valid => {
        if (valid) {
          await password(useUserStoreHook().userId, {
            password: this.form.newPassword
          })
          ElMessage.success("密码修改成功，请使用新密码登录")
          useUserStoreHook().logOut()
        } else {
          return false
        }
      })
    }
  }
}
</script>

<style></style>
