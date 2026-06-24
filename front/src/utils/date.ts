/**
 * Parse the time to string
 * @param {(Object|string|number)} time
 * @param {string} cFormat
 * @returns {string | null}
 */
export function parseTime(time, cFormat = null) {
  if (arguments.length === 0) {
    return null
  }
  const format = cFormat || "{y}-{m}-{d} {h}:{i}:{s}"
  let date
  if (typeof time === "object") {
    date = time
  } else {
    if (typeof time === "string" && /^[0-9]+$/.test(time)) {
      time = parseInt(time)
    }
    if (typeof time === "number" && time.toString().length === 10) {
      time = time * 1000
    }
    date = new Date(time)
  }
  const formatObj = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay()
  }
  const time_str = format.replace(/{([ymdhisa])+}/g, (result, key) => {
    const value = formatObj[key]
    // Note: getDay() returns 0 on Sunday
    if (key === "a") {
      return ["日", "一", "二", "三", "四", "五", "六"][value]
    }
    return value.toString().padStart(2, "0")
  })
  return time_str
}

/**
 * @param {number} time
 * @param {string} option
 * @returns {string}
 */
export function formatTime(time, option) {
  if (("" + time).length === 10) {
    time = parseInt(time) * 1000
  } else {
    time = +time
  }
  const d = new Date(time)
  const now = Date.now()

  const diff = (now - d) / 1000

  if (diff < 30) {
    return "刚刚"
  } else if (diff < 3600) {
    // less 1 hour
    return Math.ceil(diff / 60) + "分钟前"
  } else if (diff < 3600 * 24) {
    return Math.ceil(diff / 3600) + "小时前"
  } else if (diff < 3600 * 24 * 2) {
    return "1天前"
  }
  if (option) {
    return parseTime(time, option)
  } else {
    return (
      d.getMonth() + 1 + "月" + d.getDate() + "日" + d.getHours() + "时" + d.getMinutes() + "分"
    )
  }
}

/**
 * @param {string} url
 * @returns {Object}
 */
export function param2Obj(url) {
  const search = url.split("?")[1]
  if (!search) {
    return {}
  }
  return JSON.parse(
    '{"' +
      decodeURIComponent(search)
        .replace(/"/g, '\\"')
        .replace(/&/g, '","')
        .replace(/=/g, '":"')
        .replace(/\+/g, " ") +
      '"}'
  )
}

// 根据今天计算周一和周日
export const computeMondaySunday = date => {
  const nowTime = date.getTime()
  // getDay()返回0-6，其中0表示周日，需特殊处理
  const day = date.getDay() > 0 ? date.getDay() : 7 // 表示当前是周几
  const oneDayTime = 24 * 60 * 60 * 1000 // 一天的总ms
  // 本周一时间戳
  const mondayTime = nowTime - (day - 1) * oneDayTime
  // 本周日时间戳
  const sundayTime = nowTime + (7 - day) * oneDayTime
  // 格式化时间
  const startDay = parseTime(mondayTime, "{y}-{m}-{d}")
  const endDay = parseTime(sundayTime, "{y}-{m}-{d}")

  console.log(`本周一:${startDay}  本周日:${endDay}`)
  return [startDay, endDay]
}

//根据传入日期，获取该日期的上一周
export const getLastWeekFn = date => {
  const day = new Date(date).getTime()
  //判断传入日期是周几
  const dayCode = new Date(day).getDay() > 0 ? new Date(day).getDay() : 7
  const dayTime = 24 * 60 * 60 * 1000
  let Mon = new Date(day - dayTime * (dayCode - 1)) //传入时间的周一
  Mon = parseTime(Mon, "{y}-{m}-{d}")

  let endDate = new Date(new Date(Mon).getTime() - dayTime) //上周日
  endDate = parseTime(endDate, "{y}-{m}-{d}")
  let startDate = new Date(new Date(endDate).getTime() - 6 * dayTime) //上周一
  startDate = parseTime(startDate, "{y}-{m}-{d}")
  return [startDate, endDate]
}

//根据传入日期，获取昨天的日期
export const getYestoday = date => {
  const day = new Date(date).getTime()
  const dayTime = 24 * 60 * 60 * 1000
  let yestoday = new Date(day - dayTime)
  yestoday = parseTime(yestoday, "{y}-{m}-{d}")
  return yestoday
}

//根据传入日期，获取昨天的日期
export const getLastMonth = date => {
  const today = new Date(date)
  let year = today.getFullYear()
  let month = today.getMonth() // 从0开始的月份
  month-- // 减去1得到上个月
  if (month < 0) {
    // 如果是0则表示上一年的12月
    month = 11 // 11表示下一年的1月
    year--
  }
  const firstDayOfLastMonth = new Date(year, month, 1)

  // 获取当月的第一天
  const currentDate = new Date(date)
  currentDate.setDate(1)
  // 将日期设置为上一个月的最后一天
  currentDate.setDate(0)
  // 获取上个月最后一天
  const lastDayOfLastMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate()
  )
  return [
    parseTime(firstDayOfLastMonth, "{y}-{m}-{d}"),
    parseTime(lastDayOfLastMonth, "{y}-{m}-{d}")
  ]
}

// 返回YYYY-MM-DD时间
export function formatDateDay(time) {
  const date = new Date(time)

  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  const day = date.getDate().toString().padStart(2, "0")
  return `${year}-${month}-${day}`
}
// 返回YYYY-MM时间
export function formatDateMonth(time) {
  const date = new Date(time)

  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  // const day = date.getDate().toString().padStart(2, "0")
  return `${year}-${month}`
}
// 返回YYYY时间
export function formatDateYear(time) {
  const date = new Date(time)

  const year = date.getFullYear()
  // const month = (date.getMonth() + 1).toString().padStart(2, "0")
  // const day = date.getDate().toString().padStart(2, "0")
  return `${year}`
}
// 获取本月第一天
export function formatMonthFirstDate(time) {
  const date = new Date(time)

  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  return `${year}-${month}-01`
}

// 获取本月第一天
export function getfirstDayOfMonth(time) {
  const date = new Date(time)

  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  return `${year}-${month}-01`
}

//获取本月最后一天
export function getLastDayOfMonth(time) {
  const date = new Date(time)
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const lastDay = new Date(year, month, 0).getDate()
  const newMonth = (date.getMonth() + 1).toString().padStart(2, "0")
  return `${year}-${newMonth}-${lastDay}`
}

//获取当天后的30天
export function getTodayAfter30Day() {
  const date = new Date().getTime()
  const dayTime = 24 * 60 * 60 * 1000
  let afterDay = new Date(date + 30 * dayTime)
  afterDay = parseTime(afterDay, "{y}-{m}-{d}")
  return afterDay
}

// 获取本年第一天
export function getfirstDayOfYear(time) {
  const date = new Date(time)

  const year = date.getFullYear()
  return `${year}-01-01`
}

//获取本年最后一天
export function getLastDayOfYear(time) {
  const date = new Date(time)

  const year = date.getFullYear()
  return `${year}-12-31`
}
