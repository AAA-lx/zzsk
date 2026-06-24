import { addIcon } from "@iconify/vue/dist/offline"

/**
 * 这里存放本地图标，在 src/layout/index.vue 文件中加载，避免在首启动加载
 */

// 本地菜单图标，后端在路由的icon中返回对应的图标字符串并且前端在此处使用addIcon添加即可渲染菜单图标
import HomeFilled from "@iconify-icons/ep/home-filled"
import InformationLine from "@iconify-icons/ri/information-line"
import Lollipop from "@iconify-icons/ep/lollipop"
import AlarmWarningFill from "@iconify-icons/ri/alarm-warning-fill"
import Book2Line from "@iconify-icons/ri/book-2-line"
import ChinaRailwayFill from "@iconify-icons/ri/china-railway-fill"
import CodepenLine from "@iconify-icons/ri/codepen-line"
import EqualizerLine from "@iconify-icons/ri/equalizer-line"
import TerminalWindowLine from "@iconify-icons/ri/terminal-window-line"
import Setting from "@iconify-icons/ep/setting"

addIcon("homeFilled", HomeFilled)
addIcon("informationLine", InformationLine)
addIcon("lollipop", Lollipop)
addIcon("alarm-warning-fill", AlarmWarningFill)
addIcon("book-2-line", Book2Line)
addIcon("china-railway-fill", ChinaRailwayFill)
addIcon("codepen-line", CodepenLine)
addIcon("equalizer-line", EqualizerLine)
addIcon("setting", Setting)
addIcon("terminal-window-line", TerminalWindowLine)
