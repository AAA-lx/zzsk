import { defineStore } from "pinia"
import { store } from "@/store"
import { routerArrays } from "@/layout/types"
import { resetRouter, router } from "@/router"
import { currentUser, logout } from "@/api-sub/system/user"
import { useMultiTagsStoreHook } from "@/store/modules/multiTags"
import { setToken, removeToken, setUserInfo, DataInfo, getUserInfo, getToken } from "@/utils/auth"
import { token } from "@/api-sub/system/auth"
import { userType } from "@/store/modules/types"
import { PureHttpRequestConfig } from "@/utils/http/types"
import { crypto } from "@/utils/tool"

export const useUserStore = defineStore({
  id: "pure-user",
  state: (): userType => ({
    // 用户ID
    userId: getUserInfo()?.userId ?? "",
    // 用户名
    username:
      getUserInfo()?.nickname && getUserInfo()?.nickname.length > 0
        ? getUserInfo()?.nickname
        : getUserInfo()?.username ?? "",
    // 角色
    roles: getUserInfo()?.roles ?? [],
    // 权限
    perms: getUserInfo()?.perms ?? [],
    // 部门
    depts: getUserInfo()?.depts ?? []
  }),
  actions: {
    setUserData(
      userId: string,
      username: string,
      roles: Array<string>,
      perms: Array<string>,
      depts: Array<any>
    ) {
      this.userId = userId
      this.username = username
      this.roles = roles
      this.perms = perms
      this.depts = depts
    },
    /** 登入 */
    async loginByUsername(userData, config: PureHttpRequestConfig) {
      return new Promise((resolve, reject) => {
        // 获取token
        token(userData, config)
          .then(tokenRes => {
            const tokenInfo: DataInfo = {
              username: userData.username,
              expires: tokenRes.expires_in,
              refreshToken: tokenRes.refresh_token,
              accessToken: tokenRes.access_token
            }
            setToken(tokenInfo)
            // 获取用户信息
            currentUser()
              .then(res => {
                Object.assign(tokenInfo, res)
                setUserInfo(tokenInfo)
                resolve(res)
              })
              .catch(error => {
                reject(error)
              })
          })
          .catch(error => {
            reject(error)
          })
      })
    },
    //钉钉登录
    async dingdingLogin(tokenRes) {
      return new Promise((resolve, reject) => {
        console.log(tokenRes)
        const tokenResObject = JSON.parse(tokenRes)
        const tokenInfo: DataInfo = {
          username: tokenResObject.username,
          expires: tokenResObject.expires_in,
          refreshToken: tokenResObject.refresh_token,
          accessToken: tokenResObject.access_token
        }
        setToken(tokenInfo)
        const data = getToken()
        console.log(data.accessToken)
        // 获取用户信息
        currentUser()
          .then(res => {
            Object.assign(tokenInfo, res)
            setUserInfo(tokenInfo)
            resolve(res)
          })
          .catch(error => {
            reject(error)
          })
      })
    },
    // 统一平台已经登录了
    async autoLogin(tokenCode) {
      return new Promise((resolve, reject) => {
        const token = crypto.AES.decrypt(tokenCode, "odjndhak")
        console.log(token, "token")
        const tokenInfo: DataInfo = {
          expires: 86399,
          accessToken: token
        }
        setToken(tokenInfo)
        // 获取用户信息
        currentUser()
          .then(res => {
            Object.assign(tokenInfo, res)
            setUserInfo(tokenInfo)
            resolve(res)
          })
          .catch(error => {
            reject(error)
          })
      })
    },
    /** 前端登出 */
    async logOut(net = true) {
      if (net) {
        await logout()
      }
      reLogin()
    }
  }
})

import { getPlatformUrl } from "@/api-sub/system/auth"
/** 清空信息重回登录页 */
const reLogin = () => {
  useUserStoreHook().setUserData("", "", [], [], [])
  removeToken()
  useMultiTagsStoreHook().handleTags("equal", [...routerArrays])
  resetRouter()
  // 内部系统 token失效，都跳转到统一门户的登录地址 @丁佳瑜 2025-4-15
  // 如果是dev环境，则不跳转，直接跳转到登录页
  if (process.env.NODE_ENV === "development") {
    router.push("/login")
  } else {
    getPlatformUrl().then(res => {
      window.location.href = res
    })
  }
}

export function useUserStoreHook() {
  return useUserStore(store)
}
