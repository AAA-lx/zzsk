import { Rank } from "@/router/rank"
import { RESERVOIR_PLATFORM_HOME } from "@/router/modules/remaining"

/** 水库数字孪生平台业务路由（标准 Layout 下可独立访问） */
export default {
  path: "/reservoirPlatform",
  name: "ReservoirPlatform",
  redirect: RESERVOIR_PLATFORM_HOME,
  meta: {
    icon: "monitor-line",
    title: "水库数字孪生",
    rank: Rank.ReservoirPlatform,
    showLink: true
  },
  children: [
    {
      path: "/reservoirPlatform/safetyManagement/engineeringSafetyAppraisal",
      name: "EngineeringSafetyAppraisalManagement",
      component: () =>
        import("@/views/reservoirPlatform/safetyManagement/engineeringSafetyAppraisal/index.vue"),
      meta: {
        title: "工程安全鉴定管理",
        showLink: true
      }
    }
  ]
} as RouteConfigsTable
