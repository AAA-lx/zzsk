import { Rank } from "@/router/rank"

// 父级仅菜单分组，不配置 component（见工程约定「静态路由父级」）
export default {
  path: "/carbonVerificationSupport",
  name: "CarbonVerificationSupport",
  redirect: "/carbonVerificationSupport/originalVoucherAttachmentManagement",
  meta: {
    icon: "folder-line",
    title: "碳核查支撑",
    rank: Rank.CarbonVerificationSupport,
    showLink: true
  },
  children: [
    {
      path: "/carbonVerificationSupport/originalVoucherAttachmentManagement",
      name: "OriginalVoucherAttachmentManagement",
      component: () =>
        import("@/views/carbonVerificationSupport/originalVoucherAttachmentManagement/index.vue"),
      meta: {
        title: "原始凭证附件管理",
        showLink: true
      }
    }
  ]
} as RouteConfigsTable
