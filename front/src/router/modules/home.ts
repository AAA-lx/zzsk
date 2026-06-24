import { Rank } from "@/router/rank"

const { VITE_HIDE_HOME } = import.meta.env
const Layout = () => import("@/layout/index.vue")

export default {
  path: "/",
  name: "Home",
  component: Layout,
  meta: {
    icon: "terminal-window-line",
    title: "首页",
    rank: Rank.Home,
    showLink: VITE_HIDE_HOME === "true" ? false : true
  }
} as RouteConfigsTable
