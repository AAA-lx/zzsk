import type {
  VNode,
  FunctionalComponent,
  PropType as VuePropType,
  ComponentPublicInstance
} from "vue"
import type { ECharts } from "echarts"
import type { IconifyIcon } from "@iconify/vue"
import type { TableColumns } from "@pureadmin/table"

/**
 * 全局类型声明，无需引入直接在 `.vue` 、`.ts` 、`.tsx` 文件使用即可获得类型提示
 */
declare global {
  /**
   * 平台的名称、版本、依赖、最后构建时间的类型提示
   */
  const __APP_INFO__: {
    pkg: {
      name: string
      version: string
      dependencies: Recordable<string>
      devDependencies: Recordable<string>
    }
    lastBuildTime: string
  }

  /**
   * Window 的类型提示
   */
  interface Window {
    // Global vue app instance
    __APP__: App<Element>
    webkitCancelAnimationFrame: (handle: number) => void
    mozCancelAnimationFrame: (handle: number) => void
    oCancelAnimationFrame: (handle: number) => void
    msCancelAnimationFrame: (handle: number) => void
    webkitRequestAnimationFrame: (callback: FrameRequestCallback) => number
    mozRequestAnimationFrame: (callback: FrameRequestCallback) => number
    oRequestAnimationFrame: (callback: FrameRequestCallback) => number
    msRequestAnimationFrame: (callback: FrameRequestCallback) => number
  }

  /**
   * 打包压缩格式的类型声明
   */
  type ViteCompression =
    | "none"
    | "gzip"
    | "brotli"
    | "both"
    | "gzip-clear"
    | "brotli-clear"
    | "both-clear"

  /**
   * 全局自定义环境变量的类型声明
   * @see {@link https://yiming_chang.gitee.io/pure-admin-doc/pages/config/#%E5%85%B7%E4%BD%93%E9%85%8D%E7%BD%AE}
   */
  interface ViteEnv {
    VITE_PORT: number
    VITE_PUBLIC_PATH: string
    VITE_ROUTER_HISTORY: string
    VITE_CDN: boolean
    VITE_HIDE_HOME: string
    VITE_COMPRESSION: ViteCompression
    VITE_API_BASEURL: string
    VITE_API_BASEURL_WS: string
  }

  /**
   *  继承 `@pureadmin/table` 的 `TableColumns` ，方便全局直接调用
   */
  interface TableColumnList extends Array<TableColumns> {}

  /**
   * 对应 `public/serverConfig.json` 文件的类型声明
   * @see {@link https://yiming_chang.gitee.io/pure-admin-doc/pages/config/#serverconfig-json}
   */
  interface ServerConfigs {
    Version?: string
    Title?: string
    FrontUrl?: string
    FixedHeader?: boolean
    HiddenSideBar?: boolean
    MultiTagsCache?: boolean
    KeepAlive?: boolean
    Locale?: string
    Layout?: string
    Theme?: string
    DarkMode?: boolean
    Grey?: boolean
    Weak?: boolean
    HideTabs?: boolean
    SidebarStatus?: boolean
    EpThemeColor?: string
    ShowLogo?: boolean
    ShowModel?: string
    MenuArrowIconNoTransition?: boolean
    CachingAsyncRoutes?: boolean
    TooltipEffect?: Effect
    ResponsiveStorageNameSpace?: string
  }

  /**
   * 与 `ServerConfigs` 类型不同，这里是缓存到浏览器本地存储的类型声明
   * @see {@link https://yiming_chang.gitee.io/pure-admin-doc/pages/config/#serverconfig-json}
   */
  interface StorageConfigs {
    version?: string
    title?: string
    fixedHeader?: boolean
    hiddenSideBar?: boolean
    multiTagsCache?: boolean
    keepAlive?: boolean
    locale?: string
    layout?: string
    theme?: string
    darkMode?: boolean
    grey?: boolean
    weak?: boolean
    hideTabs?: boolean
    sidebarStatus?: boolean
    epThemeColor?: string
    showLogo?: boolean
    showModel?: string
    username?: string
  }

  /**
   * `responsive-storage` 本地响应式 `storage` 的类型声明
   */
  interface ResponsiveStorage {
    locale: {
      locale?: string
    }
    layout: {
      layout?: string
      theme?: string
      darkMode?: boolean
      sidebarStatus?: boolean
      epThemeColor?: string
    }
    configure: {
      grey?: boolean
      weak?: boolean
      hideTabs?: boolean
      showLogo?: boolean
      showModel?: string
      multiTagsCache?: boolean
    }
    tags?: Array<any>
  }

  /**
   * 平台里所有组件实例都能访问到的全局属性对象的类型声明
   */
  interface GlobalPropertiesApi {
    $echarts: ECharts
    $storage: ResponsiveStorage
    $config: ServerConfigs
  }

  interface LessCodeConfig {
    id?: string
    type: string
    name: string
    icon?: IconifyIcon
    required?: boolean
    value?: any
    trigger?: "blur" | "change" // 表单校验的触发时机
    config: {
      placeholder?: string
      maxlength?: number // 输入框字段长度
      options?: { id: number; label: string }[]
      numberType?: "number" | "percent" // 数值格式限制
      precision?: number // 数值组件保留小数点
      format?: "YYYY-MM-DD" | "YYYY-MM-DD HH:mm" | "YYYY-MM-DD HH:mm:ss" | "YYYY-MM" // 日期时间选择器 格式类型
      border?: "solid" | "dashed" // 分割线类型
      upload?: "all" | "camera" // 上传图片的方式 all上传+拍照 camera拍照
      limitLength?: number // 最大上传张数
      limitSize?: number // 单张照片大小上限
      needName?: boolean // 图片上传是否需要名字 默认没有，帮代办审批也会有此需求
      range?: number // 地理位置 范围
      forms?: LessCodeConfig[] // 子表单
      suffix?: string // 附件上传
    }
  }
}

interface formDesignerText {
  name?: string
  colSpan?: 12 | 24
  config?: LessCodeConfig[]
}
