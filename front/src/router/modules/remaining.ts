const Layout = () => import("@/layout/index.vue")

/** 水库数字孪生全屏首页路径（登录后默认跳转） */
export const RESERVOIR_PLATFORM_HOME = "/reservoirPlatform/home"

export default [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/login/index.vue"),
    meta: {
      title: "登录",
      showLink: false,
      rank: 101
    }
  },
  {
    path: "/redirect",
    component: Layout,
    meta: {
      title: "加载中...",
      showLink: false,
      rank: 102
    },
    children: [
      {
        path: "/redirect/:path(.*)",
        name: "Redirect",
        component: () => import("@/layout/redirect.vue")
      }
    ]
  },
  {
    path: "/dingding-redirect",
    name: "DingDingRedirect",
    component: () => import("@/views/login/dingding.vue"),
    meta: {
      title: "钉钉登录重定向",
      showLink: false,
      rank: 108
    }
  },
  {
    path: RESERVOIR_PLATFORM_HOME,
    name: "ReservoirPlatformHome",
    component: () => import("@/views/reservoirPlatform/home/index.vue"),
    meta: {
      title: "水库数字孪生",
      icon: "monitor-line",
      showLink: true,
      rank: 2
    }
  }
  // 后端同步用户数据的时候会导致前端开发账号变成默认角色从而丢失所有菜单权限，所以此处保留写死的菜单和角色配置
  // {
  //   path: "/business-organization",
  //   component: Layout,
  //   meta: {
  //     title: "组织管理",
  //     showLink: true,
  //     rank: 103,
  //     icon: "el-icon-menu"
  //   },
  //   children: [
  //     {
  //       path: "/business-organization/org/user",
  //       name: "用户管理",
  //       meta: {
  //         title: "用户管理",
  //         showLink: true,
  //         rank: 103,
  //         icon: "el-icon-menu"
  //       },
  //       component: () => import("@/views/businessOrganization/org/user/index.vue")
  //     }
  //   ]
  // },
  // {
  //   path: "/system",
  //   component: Layout,
  //   meta: {
  //     title: "菜单管理",
  //     showLink: true,
  //     rank: 103,
  //     icon: "el-icon-menu"
  //   },
  //   children: [
  //     {
  //       path: "/system/menu/web",
  //       name: "web菜单管理",
  //       meta: {
  //         title: "web菜单管理",
  //         showLink: true,
  //         rank: 103,
  //         icon: "el-icon-menu"
  //       },
  //       component: () => import("@/views/system/menu/web/index.vue")
  //     }
  //   ]
  // }
] as Array<RouteConfigsTable>
