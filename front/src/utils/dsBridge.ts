import { SamplePointItem } from "@/api/waterassay/waSampleBase"

/** token 失效 */
export const tokenFailure = () => {
  window.dsBridge?.call("tokenFailure", {}, function (responseData) {})
}

/** 关闭页面 */
export const finish = () => {
  window.dsBridge?.call("finish", {}, function (responseData) {})
  window.webbridge?.callHandler("backNativeApp")
}
/**
 * 跳转报警详情
 * type: 类型(1.运行报警,2.指标报警,3.运行异常,4.指标异常)
 */
export const alarmDetail = (item: AlarmListItem, callback) => {
  window.dsBridge?.call(
    "alarmDetail",
    { id: item.id, workorderId: item.workorderId, type: item.type },
    function (responseData) {
      callback && callback()
    }
  )
}

export const lookUrl = url => {
  window.dsBridge?.call("lookUrl", { url }, function (responseData) {})
}

/**
 * 站点视频
 * id: 站点id
 */
export const video = (id: string) => {
  window.dsBridge?.call("video", { id }, function (responseData) {})
}
/**
 * 选择采样点
 */
export const chooseSamplePoint = (point: SamplePointItem) => {
  window.dsBridge?.call(
    "chooseSamplePoint",
    { id: point.id, name: point.stationName, moduleType: point.stationCategory },
    function (responseData) {}
  )
}
