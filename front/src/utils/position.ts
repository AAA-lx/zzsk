/*
 * Lat1 Lng1 表示A点经纬度，Lat2 Lng2 表示B点经纬度；
 * a=Lat1–Lat2 为两点纬度之差 b=Lng1-Lng2 为两点经度之差； 6378.137为地球半径，单位为千米；  计算出来的结果单位为千米。
 * 通过经纬度获取距离(单位：米)
 * @param lat1
 * @param lng1
 * @param lat2
 * @param lng2
 * @return
 */
export function getDistance(lat1, lng1, lat2, lng2) {
  const EARTH_RADIUS = 6378.137
  const radLat1 = rad(lat1)
  const radLat2 = rad(lat2)
  const a = radLat1 - radLat2
  const b = rad(lng1) - rad(lng2)
  let s =
    2 *
    Math.asin(
      Math.sqrt(
        Math.pow(Math.sin(a / 2), 2) +
          Math.cos(radLat1) * Math.cos(radLat2) * Math.pow(Math.sin(b / 2), 2)
      )
    )
  s = s * EARTH_RADIUS
  //s = Math.round(s * 10000d) / 10000d;
  s = Math.round(s * 10000) / 10000
  s = s * 1000 // 乘以1000是换算成米
  return s
}

function rad(d) {
  return (d * Math.PI) / 180.0
}
