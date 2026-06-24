/** 平台规定只有 home 路由的 rank 才能为 0 ，所以后端在返回 rank 的时候需要从 1 开始哦 */
export enum Rank {
  Home = 0, // 首页
  Screen = 1, // 大屏
  Error = 3, // 错误页面
  Water = 6, // 排水户
  Line = 7, // 管网
  PumpStation = 8, // 泵站
  SewagePlant = 9, // 污水厂
  AgriculturalPollution = 10, // 农污站
  Outlet = 11, // 河道排口
  Enterprise = 12, // 企业
  BusinessOrg = 13, // 业务组织
  EquipCenter = 14, // 设备中心
  System = 15, // 系统管理
  LessCode = 16, // 低代码平台
  WorkFlow = 17, //工作流,
  Samples = 24, // 示例页
  Detail = 25, // 示例页
  CarbonVerificationSupport = 26, // 碳核查支撑
  ReservoirPlatform = 27 // 水库数字孪生平台
}
