/**
 * 水库数字孪生平台 — 四全/四制/四预/四管 左侧菜单树
 * 数据来源：.cursor/requirement/水库软件平台/目录/目录.docx
 * 展示文案已去掉二、三级目录前的编号
 */

/** 顶部模块键名 */
export type ReservoirModuleKey = "siQuan" | "siZhi" | "siYu" | "siGuan"

/** 菜单节点 */
export interface ReservoirMenuNode {
  /** 唯一标识，用于 el-menu index */
  id: string
  /** 展示文案 */
  label: string
  children?: ReservoirMenuNode[]
}

/** 顶部模块配置 */
export interface ReservoirModuleConfig {
  key: ReservoirModuleKey
  label: string
  menus: ReservoirMenuNode[]
}

/** 四全菜单 */
const siQuanMenus: ReservoirMenuNode[] = [
  {
    id: "sq-1",
    label: "水库全要素管理",
    children: [
      { id: "sq-1-1", label: "工程特性信息" },
      {
        id: "sq-1-2",
        label: "运行管理信息",
        children: [
          { id: "sq-1-2-1", label: "调度操作日志" },
          { id: "sq-1-2-2", label: "泄洪操作记录" },
          { id: "sq-1-2-3", label: "水位变化曲线记录" }
        ]
      },
      {
        id: "sq-1-3",
        label: "库区，下游河道信息",
        children: [
          { id: "sq-1-3-1", label: "库区信息" },
          { id: "sq-1-3-2", label: "下游河道信息" }
        ]
      },
      {
        id: "sq-1-4",
        label: "应急物资管理",
        children: [
          { id: "sq-1-4-1", label: "基础信息" },
          { id: "sq-1-4-2", label: "出入库信息" }
        ]
      },
      { id: "sq-1-5", label: "形象面貌" }
    ]
  },
  {
    id: "sq-2",
    label: "水库全覆盖监控",
    children: [
      {
        id: "sq-2-1",
        label: "水雨情监测",
        children: [
          { id: "sq-2-1-1", label: "实时水位，库容" },
          { id: "sq-2-1-2", label: "历史水位，库容" },
          { id: "sq-2-1-3", label: "实时降雨量" },
          { id: "sq-2-1-4", label: "历史降雨量" },
          { id: "sq-2-1-5", label: "汛期站点降雨量记录" },
          { id: "sq-2-1-6", label: "汛期水位记录" },
          { id: "sq-2-1-7", label: "年月日站点水雨情统计" }
        ]
      },
      {
        id: "sq-2-2",
        label: "工情监测",
        children: [
          { id: "sq-2-2-1", label: "闸门实时工情" },
          { id: "sq-2-2-2", label: "闸门历史工情" },
          { id: "sq-2-2-3", label: "上下游实时水位水温" },
          { id: "sq-2-2-4", label: "上下游历史水位水温" },
          { id: "sq-2-2-5", label: "启闭机实时运行状态" },
          { id: "sq-2-2-6", label: "启闭计历史运行工情" }
        ]
      },
      {
        id: "sq-2-3",
        label: "工程安全监测",
        children: [
          { id: "sq-2-3-1", label: "主坝安全监测" },
          { id: "sq-2-3-2", label: "副坝安全监测" },
          { id: "sq-2-3-3", label: "溢洪道安全监测" },
          { id: "sq-2-3-4", label: "渠首闸安全监测" }
        ]
      },
      {
        id: "sq-2-4",
        label: "流量监测",
        children: [
          { id: "sq-2-4-1", label: "实时流量" },
          { id: "sq-2-4-2", label: "历史流量" }
        ]
      },
      {
        id: "sq-2-5",
        label: "水质检测",
        children: [
          { id: "sq-2-5-1", label: "实时数据" },
          { id: "sq-2-5-2", label: "历史趋势" }
        ]
      },
      { id: "sq-2-6", label: "视频监控" }
    ]
  },
  {
    id: "sq-3",
    label: "全天候运行态势",
    children: [
      { id: "sq-3-1", label: "工程巡查态势" },
      { id: "sq-3-2", label: "工程检查态势" },
      { id: "sq-3-3", label: "运行督察态势" },
      { id: "sq-3-4", label: "隐患处理态势" },
      { id: "sq-3-5", label: "维修养护态势" },
      { id: "sq-3-6", label: "工程调度态势" },
      { id: "sq-3-7", label: "与逆行统计分析" }
    ]
  },
  {
    id: "sq-4",
    label: "全生命周期管理",
    children: [
      {
        id: "sq-4-1",
        label: "工程基础信息管理",
        children: [
          { id: "sq-4-1-1", label: "水库基本信息管理" },
          { id: "sq-4-1-2", label: "组织机构信息管理" }
        ]
      },
      {
        id: "sq-4-2",
        label: "工程技术属性管理",
        children: [
          { id: "sq-4-2-1", label: "工程信息维护" },
          { id: "sq-4-2-2", label: "库容曲线管理" }
        ]
      },
      {
        id: "sq-4-3",
        label: "工程 BIM 模型",
        children: [
          { id: "sq-4-3-1", label: "BIM 模型文件管理页" },
          { id: "sq-4-3-2", label: "BIM 模型展示页" }
        ]
      },
      {
        id: "sq-4-4",
        label: "管理信息",
        children: [
          { id: "sq-4-4-1", label: "管理单位信息" },
          { id: "sq-4-4-2", label: "管理人员信息" }
        ]
      },
      { id: "sq-4-5", label: "测站信息" },
      {
        id: "sq-4-6",
        label: "工程划界信息",
        children: [
          { id: "sq-4-6-1", label: "划界依据" },
          { id: "sq-4-6-2", label: "政府公告" },
          { id: "sq-4-6-3", label: "划界批文" },
          { id: "sq-4-6-4", label: "实景图片" }
        ]
      },
      { id: "sq-4-7", label: "注册登记信息" },
      {
        id: "sq-4-8",
        label: "设备信息管理",
        children: [
          { id: "sq-4-8-1", label: "设备档案" },
          { id: "sq-4-8-2", label: "设备生命周期管理" }
        ]
      }
    ]
  }
]

/** 四制菜单 */
const siZhiMenus: ReservoirMenuNode[] = [
  {
    id: "sz-1",
    label: "运行制度管理",
    children: [
      { id: "sz-1-1", label: "现有制度" },
      { id: "sz-1-2", label: "历史记录" }
    ]
  },
  {
    id: "sz-2",
    label: "两册一表管理",
    children: [
      { id: "sz-2-1", label: "水库管理手册" },
      { id: "sz-2-2", label: "精细化作业指导手册" },
      { id: "sz-2-3", label: "人员-部门-岗位-事项对应表" }
    ]
  },
  {
    id: "sz-3",
    label: "四个责任人管理",
    children: [
      { id: "sz-3-1", label: "现有责任人" },
      { id: "sz-3-2", label: "责任人履职记录" }
    ]
  },
  {
    id: "sz-4",
    label: "岗位责任管理",
    children: [
      { id: "sz-4-1", label: "行政岗" },
      { id: "sz-4-2", label: "管理岗" },
      { id: "sz-4-3", label: "技术岗" },
      { id: "sz-4-4", label: "巡查岗" }
    ]
  }
]

/** 四管菜单 */
const siGuanMenus: ReservoirMenuNode[] = [
  {
    id: "sg-1",
    label: "除险加固管理",
    children: [
      { id: "sg-1-1", label: "工程项目台账" },
      { id: "sg-1-2", label: "工程实施管理" },
      { id: "sg-1-3", label: "工程资料管理" },
      { id: "sg-1-4", label: "工程验收管理" }
    ]
  },
  {
    id: "sg-2",
    label: "体检管理",
    children: [
      {
        id: "sg-2-1",
        label: "水库巡查",
        children: [
          { id: "sg-2-1-1", label: "巡查排班管理" },
          { id: "sg-2-1-2", label: "日常巡查管理" },
          { id: "sg-2-1-3", label: "巡查线路信息管理" },
          { id: "sg-2-1-4", label: "巡查定位" },
          { id: "sg-2-1-5", label: "巡查报表管理" }
        ]
      },
      {
        id: "sg-2-2",
        label: "防汛检查",
        children: [
          { id: "sg-2-2-1", label: "检查计划管理" },
          { id: "sg-2-2-2", label: "汛前检查情况" },
          { id: "sg-2-2-3", label: "工程隐患排查" },
          { id: "sg-2-2-4", label: "防汛安全检查" },
          { id: "sg-2-2-5", label: "责任落实检查" },
          { id: "sg-2-2-6", label: "汛前检查统计" },
          { id: "sg-2-2-7", label: "工情信息更新" }
        ]
      },
      {
        id: "sg-2-3",
        label: "定期体检",
        children: [
          { id: "sg-2-3-1", label: "体检任务管理" },
          { id: "sg-2-3-2", label: "体检数据管理" },
          { id: "sg-2-3-3", label: "体检报告管理" },
          { id: "sg-2-3-4", label: "问题处置管理" }
        ]
      },
      {
        id: "sg-2-4",
        label: "专项检查",
        children: [
          { id: "sg-2-4-1", label: "专项检查计划" },
          { id: "sg-2-4-2", label: "检查实施" },
          { id: "sg-2-4-3", label: "问题修复方案" }
        ]
      },
      {
        id: "sg-2-5",
        label: "工程检查",
        children: [
          { id: "sg-2-5-1", label: "观测任务管理" },
          { id: "sg-2-5-2", label: "监测设备管理" },
          { id: "sg-2-5-3", label: "监测成果管理" },
          { id: "sg-2-5-4", label: "问题处置管理" }
        ]
      },
      {
        id: "sg-2-6",
        label: "设备检查",
        children: [
          { id: "sg-2-6-1", label: "设备台账管理" },
          { id: "sg-2-6-2", label: "日常检查" },
          { id: "sg-2-6-3", label: "专项检查" },
          { id: "sg-2-6-4", label: "定期检查" },
          { id: "sg-2-6-5", label: "点检检查" },
          { id: "sg-2-6-6", label: "安全检查" }
        ]
      }
    ]
  },
  {
    id: "sg-3",
    label: "维修养护管理",
    children: [
      { id: "sg-3-1", label: "维修养护计划" },
      { id: "sg-3-2", label: "维修养护工单" },
      { id: "sg-3-3", label: "维修养护记录" },
      { id: "sg-3-4", label: "养护过程跟踪" },
      { id: "sg-3-5", label: "验收管理" }
    ]
  },
  {
    id: "sg-4",
    label: "安全管理",
    children: [
      { id: "sg-4-1", label: "工程安全鉴定管理" },
      { id: "sg-4-2", label: "周界安全管理" }
    ]
  }
]

/** 顶部模块列表（四预菜单暂空） */
export const reservoirModules: ReservoirModuleConfig[] = [
  { key: "siQuan", label: "四全", menus: siQuanMenus },
  { key: "siZhi", label: "四制", menus: siZhiMenus },
  { key: "siYu", label: "四预", menus: [] },
  { key: "siGuan", label: "四管", menus: siGuanMenus }
]

/** 按模块键获取菜单树 */
export function getMenusByModule(key: ReservoirModuleKey): ReservoirMenuNode[] {
  return reservoirModules.find(item => item.key === key)?.menus ?? []
}
