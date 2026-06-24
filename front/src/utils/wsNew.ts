import { emitter } from "@/utils/mitt"
import { useUserStoreHook } from "@/store/modules/user"
const userStore = useUserStoreHook()
// WebSocket构造函数，创建WebSocket对象
let ws = null
let handClose = false // 是否主动关闭
let timeConnect = 0

// 连接成功后的回调函数
function onopen() {
  console.log("客户端连接成功")
}

// 从服务器接受到信息时的回调函数
function onmessage(e) {
  // console.log("收到服务器响应", e)
}

// 连接关闭后的回调函数
function onclose() {
  console.log("关闭客户端连接")
  if (!handClose) {
    timeConnect++
    console.log("第" + timeConnect + "次重连")
    // 进行重连
    setTimeout(function () {
      connectWs()
    }, 1000)
  }
}

// 连接失败后的回调函数
function onerror() {
  console.log("连接失败了")
}

// 监听窗口关闭事件，当窗口关闭时，主动去关闭websocket连接，防止连接还没断开就关闭窗口，这样服务端会抛异常。
window.onbeforeunload = function () {
  closeWs()
}

export const connectWs = () => {
  if (ws) {
    closeWs()
  }
  let ws_url = "/zhyinfo-operation-manager/websocket/operation"
  if (import.meta.env.MODE === "development") {
    ws_url = import.meta.env.VITE_API_BASEURL_WS + ws_url + `?userId=${userStore.userId}`
    // ws_url = "ws://192.168.10.119:29181/websocket/operation" + `?userId=${userStore.userId}`
  } else {
    ws_url =
      location.origin.replace("http", "ws") +
      import.meta.env.VITE_API_BASEURL_WS +
      ws_url +
      `?userId=${userStore.userId}`
  }

  ws = new WebSocket(ws_url)

  ws.onopen = onopen
  ws.onmessage = onmessage
  ws.onclose = onclose
  ws.onerror = onerror
}
export const closeWs = () => {
  handClose = true
  timeConnect = 0
  ws?.close()
  ws = null
}

export enum VarTagCodeType {
  "Error" = "Error",
  "Running" = "Running",
  "Liquidl" = "Liquidl",
  "LiquidH" = "LiquidH",
  "Liquid" = "Liquid",
  "Flowrate" = "Flowrate", // 瞬时流量
  "TotalFlowrate" = "TotalFlowrate", // 累计流量
  "DayRainfall" = "DayRainfall", // 日降雨量
  "AutoManual" = "AutoManual", // "自动手动","自动/手动(泵站控制模式)0手动，1自动")
  "KK" = "KK", // 设备是否可控
  "PLFK" = "PLFK", // 频率
  "CloseOk" = "CloseOk", // 关到位
  "OpenOk" = "OpenOk", // 开到位
  "TotalElectricity" = "TotalElectricity", // 总电量
  "LocalRemote" = "LocalRemote", // 控制模式,本地/远程
  "OperationMode" = "OperationMode", // 运行模式,液位/恒流量
  "pumpRunSort" = "pumpRunSort", // 泵站运行顺序
  "BCYXSC" = "BCYXSC", // 本次运行时长
  "LJYXSC" = "LJYXSC", // 累计运行时长
  "D1QDYW" = "D1QDYW", // 第一启泵液位
  "D2QDYW" = "D2QDYW", // 第二启泵液位
  "D3QDYW" = "D3QDYW", // 第三启泵液位
  "D4QDYW" = "D4QDYW", // 第四启泵液位
  "D5QDYW" = "D5QDYW", // 第五启泵液位
  "TBYW" = "TBYW", // 停泵液位
  "ultraHighAlarm" = "ultraHighAlarm", // 超高报警
  "ultraLowAlarm" = "ultraLowAlarm", // 超低报警
  "perFLow" = "perFLow", // 恒流量
  "CurrentA" = "CurrentA", // A相电流
  "CurrentB" = "CurrentB", // B相电流
  "CurrentC" = "CurrentC", // C相电流
  "VoltageA" = "VoltageA", // A相电压
  "VoltageB" = "VoltageB", // B相电压
  "VoltageC" = "VoltageC" // C相电压
}
