<template>
  <el-dialog
    :modelValue="modelValue"
    draggable
    width="1200px"
    top="5vh"
    @closed="emit('update:modelValue', false)"
  >
    <el-input
      v-model="searchAdderss"
      placeholder="请输入站点名"
      clearable
      class="!absolute !w-[400px] z-[999] top-20 right-10"
    >
      <template #append>
        <span @click="handleAddressChange" class="cursor-pointer">搜索</span>
      </template>
    </el-input>
    <div id="gisMap" style="width: 100%; height: 700px" />
    <div class="flex justify-between items-center pt-4">
      <el-row class="flex-1">
        <el-col :span="8">选中站点:{{ selectGeometry.stationName }}</el-col>
        <el-col :span="8">gid: {{ selectGeometry.gisId }}</el-col>
      </el-row>
      <el-button @click="emitPoints" type="primary">选取</el-button>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ModuleType } from "@/router/list"
import AgriculturalPollution from "./img/agriculturalPollution.png"
import Pump from "./img/pump.png"
import Drainage from "./img/drainage.png"
import Outlet from "./img/outlet.png"
import Sewage from "./img/sewage.png"
import { ElMessage } from "element-plus"
import { ref, watch, nextTick, PropType, onBeforeUnmount } from "vue"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { CRS_4549, gisLogin, queryLayerById, queryMultiLayer } from "@/api/gis/index"
defineOptions({
  name: "PickGISDialog"
})

const props = defineProps({
  modelValue: Boolean,
  gisId: Number || String,
  moduleType: String as PropType<ModuleType>
})
let markerGroup
let layerid: number // 数据来源于武汉那边的定义
let stationIcon: any = null
let loaded = false // 添加此变量保证gisId存在的时候移动视图打点后不会被loadAllStation清空
interface Geometry {
  gisId: number | string
  stationName: string
  gisx: number
  gisy: number
}
let selectGeometry = ref<Geometry>({
  gisId: undefined,
  stationName: undefined,
  gisx: undefined,
  gisy: undefined
})

let labelKey = "站点名称"
switch (props.moduleType) {
  case ModuleType.Drainage: // 排水户
    layerid = 3
    stationIcon = Drainage
    labelKey = "管点编号"
    break
  case ModuleType.AgriculturalPollution: // 农污站
    layerid = 58
    stationIcon = AgriculturalPollution
    break
  case ModuleType.Pump: // 泵站
    layerid = 5
    stationIcon = Pump
    break
  case ModuleType.Sewage: // 污水厂
    layerid = 4
    stationIcon = Sewage
    break
  case ModuleType.Outlet: // 排口
    layerid = 24
    stationIcon = Outlet
    labelKey = "管点编号"
    break
}
let access_token = undefined
const emit = defineEmits(["update:modelValue", "update:gisId", "update:gisx", "update:gisy"])
const pickGisId = ref()
let map: any // 地图
let centerLatlng // 地图中心点经纬度
let centerXY // 地图中心点xy
watch(
  () => props.modelValue,
  async value => {
    pickGisId.value = props.gisId
    if (value) {
      access_token = access_token ?? (await gisLogin())
      if (!map) {
        await nextTick()
        loadMap()
      } else {
        initPoint()
      }
    } else {
      selectGeometry.value = {
        gisx: undefined,
        gisy: undefined,
        gisId: undefined,
        stationName: undefined
      }
    }
  }
)

onBeforeUnmount(() => {
  map?.remove()
  map = null
})
async function loadMap() {
  // 设定中心点和初始缩放级别
  map = L.map("gisMap").setView([31.724279626934894, 119.58234071731569], 12) // 之后一定要setView，不然就是灰色的啥都看不到
  markerGroup = L.layerGroup().addTo(map)
  initPoint()
  loadMapWMS()
  // 监听地图中心点的变化进行大数据量的按需加载
  map.on("moveend", function () {
    centerLatlng = this.getCenter()
    centerXY = CRS_4549.project(centerLatlng)
    loaded && handleAddressChange()
  })
  centerLatlng = map.getCenter()
  centerXY = CRS_4549.project(centerLatlng)
  loadAllStation()
}

function initPoint() {
  if (!pickGisId.value) {
    // 初始化定位服务
    map.setView([31.724279626934894, 119.58234071731569], 12)
  } else {
    // 根据gis搜索到点，获取xy值
    getGeometryByGisId(pickGisId.value)
  }
}
const searchAdderss = ref("") // 按中文搜索地址
function handleAddressChange() {
  if (searchAdderss.value) {
    markerGroup.clearLayers()
    // 按中文名查询
    queryMultiLayer({
      f: "json",
      access_token,
      layers: layerid,
      mapExtent: `{
        type: "extent",
        spatialReference: { wkid: 4549, latestWkid: 4549 },
        xmax: 466214.8628877461,
        xmin: 452450.8682168609,
        ymax: 3518184.885020411,
        ymin: 3508962.521739161
      }`,
      layerDefs: `{"${layerid}":" ( ${labelKey} like '%${searchAdderss.value}%') "}`
    })
      .then((res: any) => {
        if (res.results?.length > 0) {
          res.results.forEach(station => {
            const latlng = CRS_4549.unproject({
              x: station.geometry?.x,
              y: station.geometry?.y
            } as any)
            addMarker(latlng, {
              stationName: station.attributes[labelKey],
              gisId: station.attributes?.gid,
              gisx: station.geometry?.x,
              gisy: station.geometry?.y
            })
          })
        } else if (res.error?.message) {
          ElMessage.error(res.error.message)
        }
      })
      .catch(err => {
        console.error(err)
      })
  } else {
    // 查询全量
    loadAllStation(true)
  }
}

function emitPoints() {
  emit("update:gisId", Number(selectGeometry.value.gisId))
  emit("update:gisx", selectGeometry.value.gisx)
  emit("update:gisy", selectGeometry.value.gisy)
  emit("update:modelValue", false)
}

function loadMapWMS() {
  // 加载地图
  L.tileLayer
    .wms("/app/jt-data-sync/api/v1/gis/network/map", {
      SERVICE: "WMS",
      VERSION: "1.1.1",
      REQUEST: "GetMap",
      LAYERS: "hopegeodp:vec",
      FORMAT: "image/png",
      transparent: true,
      SRS: "EPSG:4549"
    })
    .addTo(map)
  // 加载标注
  L.tileLayer
    .wms("/app/jt-data-sync/api/v1/gis/network/map", {
      SERVICE: "WMS",
      VERSION: "1.1.1",
      REQUEST: "GetMap",
      LAYERS: "hopegeodp:cva",
      FORMAT: "image/png",
      transparent: true,
      SRS: "EPSG:4549"
    })
    .addTo(map)
}
// 查找当前已绑定的站点数据
function getGeometryByGisId(gisId) {
  return new Promise((resolve, reject) => {
    queryMultiLayer({
      f: "json",
      access_token,
      layers: layerid,
      mapExtent: `{
        type: "extent",
        spatialReference: { wkid: 4549, latestWkid: 4549 },
        layout: "XY",
        cache: {},
        xmax: 466214.8628877461,
        xmin: 452450.8682168609,
        ymax: 3518184.885020411,
        ymin: 3508962.521739161
      }`,
      layerDefs: `{"${layerid}":" ( gid = '${gisId}') "}`
    })
      .then((res: any) => {
        if (res.results?.length > 0) {
          const { geometry, attributes } = res.results[0]
          selectGeometry.value = {
            gisx: geometry.x,
            gisy: geometry.y,
            gisId: attributes.gid,
            stationName: attributes[labelKey]
          }
          const latlng = CRS_4549.unproject({ x: geometry.x, y: geometry.y } as any)
          map.setView(latlng)
          addMarker(latlng, selectGeometry.value)
          resolve(true)
        } else if (res.error?.message) {
          ElMessage.error(res.error.message)
        }
      })
      .catch(err => {
        console.error(err)
        reject(err)
      })
  })
}
let pageno = 1
const pagesize = 100
/**
 * 根据类型加载所有图层,渲染点位
 * 这个接口查询的站点数量可能很多，所以分页查询
 * @param refresh 是否刷新图层，清空上次渲染的点
 */
function loadAllStation(refresh?: boolean) {
  if (refresh) {
    markerGroup.clearLayers()
  }
  loaded = false
  queryLayerById({
    f: "json",
    access_token,
    returnGeometry: true,
    withCount: true,
    pagesize,
    pageno,
    layerid,
    geometry:
      layerid === 3
        ? `{type:"extent",spatialReference:{wkid:4549,latestWkid:4549},layout:"XY",cache:{},xmax:${
            centerXY.x + 200
          },xmin:${centerXY.x - 200},ymax:${centerXY.y + 200},ymin:${centerXY.y - 200}}`
        : undefined
  })
    .then(res => {
      if (res.features?.length > 0) {
        res.features.forEach(station => {
          const latlng = CRS_4549.unproject({
            x: station.geometry?.x,
            y: station.geometry?.y
          } as any)
          addMarker(latlng, {
            stationName: station.attributes[labelKey],
            gisId: station.attributes?.gid,
            gisx: station.geometry?.x,
            gisy: station.geometry?.y
          })
        })
        if (res.count > pageno * pagesize) {
          // 标记过多会导致页面卡顿
          if (pageno * pagesize > 500) {
            loaded = true
            ElMessage.warning(`数据量过大，请输入${labelKey}进行查询`)
          } else {
            pageno++
            loadAllStation()
          }
        } else {
          pageno = 1
        }
      } else {
        ElMessage.warning("该站点类型数据为空")
      }
    })
    .catch(err => {
      console.error(err)
      ElMessage.error(err.message)
    })
}
function addMarker(latlng, geometry: Geometry) {
  L.marker(latlng, {
    icon: L.icon({
      iconUrl: stationIcon,
      iconSize: [15, 20],
      iconAnchor: [8, 20]
    }),
    geometry
  })
    .addTo(markerGroup)
    .bindTooltip(geometry.stationName, {
      direction: "top",
      offset: L.point(0, -20),
      permanent: true
    })
    .openTooltip()
    .on("click", function () {
      selectGeometry.value = this.options.geometry
    })
}
</script>
