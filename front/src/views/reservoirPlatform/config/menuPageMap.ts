/**
 * 数字孪生平台 — 左侧菜单与业务页映射
 */
export const PLATFORM_MENU_PAGE_MAP: Record<string, () => Promise<unknown>> = {
  /** 四管-安全管理-工程安全鉴定管理 */
  "sg-4-1": () =>
    import("@/views/reservoirPlatform/safetyManagement/engineeringSafetyAppraisal/index.vue")
}
