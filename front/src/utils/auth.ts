import { storageSession, storageLocal } from "@pureadmin/utils"
import { useUserStoreHook } from "@/store/modules/user"
import { s } from "@vueuse/motion/dist/nuxt-b4cb9b59"

export interface DataInfo {
  /** 用户ID */
  userId?: string
  /** 用户名 */
  username?: string
  /** 昵称 */
  nickname?: string
  /** 头像 */
  avatar?: string
  /** token */
  accessToken: string
  /** `accessToken`的过期时间（时间戳） */
  expires: number
  /** 用于调用刷新accessToken的接口时所需的token */
  refreshToken?: string
  /** 当前登陆用户的角色 */
  roles?: Array<string>
  /** 当前登陆用户的权限 */
  perms?: Array<string>
  /** 当前登录用户的部门 */
  depts?: Array<any>
  mobile?: string
}

export const UserInfoKey = "user-info"
export const TokenKey = "authorized-token"
export const ModuleTypeKey = "module-type"
export const GuestKey = "guest"

/** 获取`token` */
export function getToken(): DataInfo {
  // 此处与`TokenKey`相同，此写法解决初始化时`Cookies`中不存在`TokenKey`报错
  // return Cookies.get(TokenKey)
  //   ? JSON.parse(Cookies.get(TokenKey))
  //   : storageSession().getItem(sessionKey)

  // const accessToken = storageLocal().getItem<DataInfo>(TokenKey)?.accessToken ?? ""
  // const expires = storageLocal().getItem<DataInfo>(TokenKey)?.expires ?? 0
  return storageSession().getItem<DataInfo>(TokenKey)
}

/**
 * @description 设置`token`以及一些必要信息并采用无感刷新`token`方案
 * 无感刷新：后端返回`accessToken`（访问接口使用的`token`）、`refreshToken`（用于调用刷新`accessToken`的接口时所需的`token`，`refreshToken`的过期时间（比如30天）应大于`accessToken`的过期时间（比如2小时））、`expires`（`accessToken`的过期时间）
 * 将`accessToken`、`expires`这两条信息放在key值为authorized-token的cookie里（过期自动销毁）
 * 将`username`、`roles`、`refreshToken`、`expires`这四条信息放在key值为`user-info`的sessionStorage里（浏览器关闭自动销毁）
 */
export function setToken(data: DataInfo) {
  const { accessToken, expires } = data
  // token太长，cookie存储不了，改用storageSession
  storageSession().setItem(TokenKey, { accessToken, expires })

  // const cookieString = JSON.stringify({ accessToken, expires })
  // expires > 0
  //   ? Cookies.set(TokenKey, cookieString, {
  //       expires: (expires - Date.now()) / 86400000
  //     })
  //   : Cookies.set(TokenKey, cookieString)
}

/** 设置`moduleType` */
export function setModuleType(moduleType: string) {
  storageSession().setItem(ModuleTypeKey, moduleType)
}

/** 获取`moduleType` */
export function getModuleType(): string {
  return storageSession().getItem<string>(ModuleTypeKey)
}
/** 设置是否是游客 */
export function setGuest(flag: boolean) {
  storageSession().setItem(GuestKey, flag)
}

/** 获取是否是游客 */
export function getGuest(): boolean {
  return storageSession().getItem<boolean>(GuestKey)
}

/** 设置用户信息 */
export function setUserInfo(data: DataInfo) {
  function setSessionKey(
    userId: string,
    username: string,
    roles: Array<string>,
    perms: Array<string>,
    depts: Array<any>
  ) {
    useUserStoreHook().setUserData(userId, username, roles, perms, depts)
    storageSession().setItem(UserInfoKey, data)
  }

  if (data.userId != null && data.userId.length > 0) {
    const { userId, username, roles, perms, nickname, depts } = data
    const name = nickname && nickname.length > 0 ? nickname : username
    setSessionKey(userId, name, roles, perms, depts)
  } else {
    const userId = getUserInfo()?.userId ?? ""
    const username = getUserInfo()?.username ?? ""
    const nickname = getUserInfo()?.nickname ?? ""
    const roles = getUserInfo()?.roles ?? []
    const perms = getUserInfo()?.perms ?? []
    const depts = getUserInfo()?.depts ?? []
    const name = nickname && nickname.length > 0 ? nickname : username
    setSessionKey(userId, name, roles, perms, depts)
  }
}

/** 获取用户信息 */
export function getUserInfo() {
  return storageSession().getItem<DataInfo>(UserInfoKey)
}

/** 删除`token`以及key值为`user-info`的session信息 */
export function removeToken() {
  // Cookies.remove(TokenKey)
  storageLocal().clear()
  storageSession().clear()
}

/** 格式化token（jwt格式） */
export const formatToken = (token: string): string => {
  return "Bearer " + token
}
