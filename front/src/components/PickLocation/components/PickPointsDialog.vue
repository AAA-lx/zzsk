<template>
  <el-dialog v-model="dialogShow" draggable title="定位" class="pickpos-dialog">
    <el-input
      v-if="!props.disabled"
      v-model="searchAdderss"
      placeholder="请输入关键字"
      clearable
      class="absolute !w-[400px] z-10 top-12 left-4 z-[999]"
    >
      <template #append>
        <span @click="handleAddressChange" class="cursor-pointer">搜索</span>
      </template>
    </el-input>
    <div id="mapContainer" style="width: 100%; height: 500px; padding: 0; margin: 0" />
    <div class="flex justify-between items-center pt-4">
      <div class="flex items-center">
        <div>高德经纬度:{{ pickLongitude }},{{ pickLatitude }}</div>
      </div>
      <el-button v-if="!props.disabled" @click="emitPoints" type="primary">选取</el-button>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from "vue"
import * as L from "leaflet"
import "leaflet.chinaprovider"
import "leaflet.chinatmsproviders"
import "leaflet/dist/leaflet.css"
import { gcj02towgs84, wgs84togcj02 } from "@pureadmin/utils"
import axios from "axios"
import { ElNotification } from "element-plus"

defineOptions({
  name: "PickPointsDialog"
})

const props = defineProps({
  modelValue: Boolean,
  longitude: String, // 经度
  latitude: String, // 纬度
  disabled: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(["update:modelValue", "update:longitude", "update:latitude", "pickOk"])
const dialogShow = ref(props.modelValue)
const pickLongitude = ref<number | string>()
const pickLatitude = ref<number | string>()
watch(dialogShow, value => emit("update:modelValue", value))
watch(() => props.modelValue, initMap)

let map: any // 地图
const searchAdderss = ref("") // 按中文搜索地址
const tenantInfo = {
  mapKey: "5718382d32c8d3b63b507af15623cdcd",
  centerPoint: "119.88847354,31.70028633"
}
async function initMap(value) {
  dialogShow.value = value
  // 高德坐标
  pickLongitude.value = props.longitude
  pickLatitude.value = props.latitude
  if (value) {
    if (!map) {
      // 百度动态sdk
      await nextTick()
      loadMap()
    }
    if (props.longitude && props.latitude) {
      // wgs84坐标
      const wgs84Arr = gcj02towgs84(Number(props.longitude), Number(props.latitude))
      map.flyTo([wgs84Arr[1], wgs84Arr[0]], 15)
      addMarker([wgs84Arr[1], wgs84Arr[0]])
    }
  } else {
    mk?.remove()
    mk = undefined
    pickLongitude.value = undefined
    pickLatitude.value = undefined
  }
}

function emitPoints() {
  emit("update:longitude", pickLongitude.value)
  emit("update:latitude", pickLatitude.value)
  emit("pickOk")
  dialogShow.value = false
}
async function handleAddressChange() {
  try {
    const response = await axios.get(
      `http://api.tianditu.gov.cn/geocoder?ds={"keyWord":${searchAdderss.value}}&tk=${tenantInfo.mapKey}`
    )
    if (response.status === 200) {
      const { status, msg, location } = response.data
      if (status == 0) {
        map.flyTo([Number(location.lat), Number(location.lon)], 12)
      } else {
        ElNotification.error(`查询失败：${msg}`)
      }
    }
  } catch (error) {
    console.error("获取天气数据失败:", error)
  }
}
let titleLayer = null // 电子底图
const loadMap = () => {
  const gcj02pos = tenantInfo.centerPoint.split(",").map(Number)
  const wgs84pos = gcj02towgs84(gcj02pos[0], gcj02pos[1])
  map = L.map("mapContainer", {
    center: [wgs84pos[1], wgs84pos[0]],
    zoom: 15,
    minZoom: 6,
    maxZoom: 18,
    zoomControl: false, //缩放控件
    doubleClickZoom: false, // 禁用双击放大
    attributionControl: false // 移除右下角leaflet标识
  }).on("click", e => {
    addMarker([e.latlng.lat, e.latlng.lng])
    const gcj02 = wgs84togcj02(e.latlng.lng, e.latlng.lat)
    pickLongitude.value = gcj02[0].toFixed(8)
    pickLatitude.value = gcj02[1].toFixed(8)
  })
  // 电子地图
  const imageDZ = L.tileLayer.chinaProvider("TianDiTu.Normal.Map", {
    key: tenantInfo.mapKey
  })
  const ciaDZ = L.tileLayer.chinaProvider("TianDiTu.Normal.Annotion", {
    key: tenantInfo.mapKey
  })
  titleLayer = L.layerGroup([imageDZ, ciaDZ]) // imageDZ底图、ciaDZ标注
  titleLayer.addTo(map)
}
let mk
import ic_marker from "./ic_marker.png"
const addMarker = (latlngArr: number[]) => {
  if (mk) {
    mk.setLatLng(latlngArr)
    return
  }
  const Icon = L.icon({
    iconUrl: ic_marker,
    iconSize: [30, 30],
    iconAnchor: [10, 20] // 偏移量
  })
  mk = L.marker(latlngArr, {
    icon: Icon
  }).addTo(map)
}
</script>

<style lang="scss">
.pickpos-dialog {
  .el-dialog__body {
    padding: 0 10px 10px 10px;
    background-color: white !important;
  }
}
</style>
