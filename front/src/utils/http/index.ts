import Axios, { AxiosInstance, AxiosRequestConfig, CustomParamsSerializer } from "axios"
import { PureHttpError, RequestMethods, PureHttpResponse, PureHttpRequestConfig } from "./types.d"
import { stringify } from "qs"
import NProgress from "../progress"
import { getToken, formatToken } from "@/utils/auth"
import { useUserStoreHook } from "@/store/modules/user"
import { ElMessageBox, ElNotification } from "element-plus"
import { smSignature } from "@/utils/tool"

// 相关配置请参考：www.axios-js.com/zh-cn/docs/#axios-request-config-1
const defaultConfig: AxiosRequestConfig = {
  // 请求超时时间
  timeout: 15000,
  headers: {
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest"
  },
  // 数组格式参数序列化（https://github.com/axios/axios/issues/5142）
  paramsSerializer: {
    serialize: stringify as unknown as CustomParamsSerializer
  }
}

class PureHttp {
  constructor() {
    this.httpInterceptorsRequest()
    this.httpInterceptorsResponse()
  }

  /** token过期后，暂存待执行的请求 */
  private static requests = []

  /** 防止重复刷新token */
  private static isRefreshing = false
  /** token失效 */
  private static tokenFailure = false

  /** 初始化配置对象 */
  private static initConfig: PureHttpRequestConfig = {}

  /** 保存当前Axios实例对象 */
  private static axiosInstance: AxiosInstance = Axios.create(defaultConfig)

  /** 重连原始请求 */
  private static retryOriginalRequest(config: PureHttpRequestConfig) {
    return new Promise(resolve => {
      PureHttp.requests.push((token: string) => {
        config.headers["Authorization"] = formatToken(token)
        resolve(config)
      })
    })
  }

  /** 请求拦截 */
  private httpInterceptorsRequest(): void {
    PureHttp.axiosInstance.interceptors.request.use(
      async (config: PureHttpRequestConfig): Promise<any> => {
        // 用户配置了_noLoading或者是非iframe页面，则不显示loading
        if (!config.data?._noLoading && !config.params?._noLoading && window.top === window.self) {
          NProgress.start()
        }
        smSignature(config)
        // 设置token
        const data = getToken()
        if (data) {
          config.headers["Authorization"] = formatToken(data.accessToken)
          config.headers["X-TENANT-CODE"] = "000000"
        }
        // 优先判断post/get等方法是否传入回调，否则执行初始化设置等回调
        if (typeof config.beforeRequestCallback === "function") {
          config.beforeRequestCallback(config)
          return config
        }
        if (PureHttp.initConfig.beforeRequestCallback) {
          PureHttp.initConfig.beforeRequestCallback(config)
          return config
        }
        return config
        /** 请求白名单，放置一些不需要token的接口（通过设置请求白名单，防止token过期后再请求造成的死循环问题） */
        // const whiteList = ["/refreshToken", "/login"];
        // return whiteList.some(v => config.url.indexOf(v) > -1)
        //   ? config
        //   : new Promise(resolve => {
        //       const data = getToken();
        //       if (data) {
        //         const now = new Date().getTime();
        //         const expired = parseInt(data.expires) - now <= 0;
        //         if (expired) {
        //           if (!PureHttp.isRefreshing) {
        //             PureHttp.isRefreshing = true;
        //             // token过期刷新
        //             useUserStoreHook()
        //               .handRefreshToken({ refreshToken: data.refreshToken })
        //               .then(res => {
        //                 const token = res.data.accessToken;
        //                 config.headers["Authorization"] = formatToken(token);
        //                 PureHttp.requests.forEach(cb => cb(token));
        //                 PureHttp.requests = [];
        //               })
        //               .finally(() => {
        //                 PureHttp.isRefreshing = false;
        //               });
        //           }
        //           resolve(PureHttp.retryOriginalRequest(config));
        //         } else {
        //           config.headers["Authorization"] = formatToken(
        //             data.accessToken
        //           );
        //           resolve(config);
        //         }
        //       } else {
        //         resolve(config);
        //       }
        //     });
      },
      error => {
        return Promise.reject(error)
      }
    )
  }

  /** 响应拦截 */
  private httpInterceptorsResponse(): void {
    const instance = PureHttp.axiosInstance
    instance.interceptors.response.use(
      (response: PureHttpResponse) => {
        const $config = response.config
        // 关闭进度条动画
        NProgress.done()
        // 优先判断post/get等方法是否传入回调，否则执行初始化设置等回调
        if (typeof $config.beforeResponseCallback === "function") {
          $config.beforeResponseCallback(response)
          return this.handelResult(response)
        }
        if (PureHttp.initConfig.beforeResponseCallback) {
          PureHttp.initConfig.beforeResponseCallback(response)
          return this.handelResult(response)
        }
        return this.handelResult(response)
      },
      (error: PureHttpError) => {
        const $error = error
        $error.isCancelRequest = Axios.isCancel($error)
        // 关闭进度条动画
        NProgress.done()
        this.handelError(error)

        // 所有的响应异常 区分来源为取消请求/非取消请求
        return Promise.reject($error.response)
      }
    )
  }

  /** onFulfilled处理 */
  private handelResult(response: PureHttpResponse) {
    if (response.request.responseType === "blob") {
      return response
    }
    const { code, msg, data } = response.data
    if (code === "00000" || code === "0") {
      return data
    } else {
      ElNotification.error({
        title: "错误",
        message: msg
      })
      // throw data;
      return Promise.reject(response.data)
    }
  }

  /** onRejected处理 */
  private handelError(error: PureHttpError) {
    if (
      error.response &&
      error.response.request &&
      error.response.request.responseType === "blob"
    ) {
      return error.response
    }
    if (error.response) {
      const { status, data } = error.response
      switch (status) {
        case 400:
          ElNotification.error({
            title: "请求错误",
            message: data.msg || "请求服务器无响应！"
          })
          break
        case 404:
          ElNotification.error({
            title: "请求错误",
            message: data.msg || "Status:404，正在请求不存在的服务器记录！"
          })
          break
        case 500:
          ElNotification.error({
            title: "请求错误",
            message: data.msg || "Status:500，服务器发生错误！"
          })
          break
        case 401:
          if (!PureHttp.tokenFailure) {
            PureHttp.tokenFailure = true

            ElMessageBox.confirm(
              "当前用户已被登出或无权限访问当前资源，请尝试重新登录后再操作。",
              "无权限访问",
              {
                type: "error",
                closeOnClickModal: false,
                center: true,
                confirmButtonText: "重新登录"
              }
            )
              .then(() => {
                useUserStoreHook().logOut(false)
              })
              .finally(() => {
                PureHttp.tokenFailure = false
              })
          }
          break
        default:
          ElNotification.error({
            title: "请求错误",
            message: "请求服务器无响应！"
          })
          break
      }
    }
  }

  /** 通用请求工具函数 */
  public request<T>(
    method: RequestMethods,
    url: string,
    param?: AxiosRequestConfig,
    axiosConfig?: PureHttpRequestConfig
  ): Promise<T> {
    const config = {
      method,
      url,
      ...param,
      ...axiosConfig
    } as PureHttpRequestConfig

    // 单独处理自定义请求/响应回调
    return new Promise((resolve, reject) => {
      PureHttp.axiosInstance
        .request(config)
        .then((response: undefined) => {
          resolve(response)
        })
        .catch(error => {
          reject(error)
        })
    })
  }

  /** 单独抽离的post工具函数 */
  public post<T>(
    url: string,
    params?: AxiosRequestConfig,
    config?: PureHttpRequestConfig
  ): Promise<T> {
    return this.request<T>("post", url, params, config)
  }

  /** 单独抽离的get工具函数 */
  public get<T>(
    url: string,
    params?: AxiosRequestConfig,
    config?: PureHttpRequestConfig
  ): Promise<T> {
    return this.request<T>("get", url, params, config)
  }

  /** 单独抽离的put工具函数 */
  public put<T>(
    url: string,
    params?: AxiosRequestConfig,
    config?: PureHttpRequestConfig
  ): Promise<T> {
    return this.request<T>("put", url, params, config)
  }

  /** 单独抽离的delete工具函数 */
  public delete<T>(
    url: string,
    params?: AxiosRequestConfig,
    config?: PureHttpRequestConfig
  ): Promise<T> {
    return this.request<T>("delete", url, params, config)
  }

  /** 单独抽离的patch工具函数 */
  public patch<T>(
    url: string,
    params?: AxiosRequestConfig,
    config?: PureHttpRequestConfig
  ): Promise<T> {
    return this.request<T>("patch", url, params, config)
  }
  /** 单独抽离的导出文件函数 */
  public exportFile<T>(
    url: string,
    params?: AxiosRequestConfig,
    config: PureHttpRequestConfig = {},
    methodName = "post" as RequestMethods
  ): Promise<T> {
    if (config == null) {
      config = {}
    }
    config.responseType = "blob"
    return this.request<T>(methodName, url, params, config)
  }
}

export const http = new PureHttp()
