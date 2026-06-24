<template>
  <div class="scVideo">
    <video ref="video" class="w-full h-full object-contain" muted controls autoplay />
    <!-- v-show="show_playback" -->
    <div
      class="!absolute top-1/2 right-5 flex flex-col items-center -translate-y-1/2 py-2"
      style="background-color: rgba(0, 0, 0, 0.5); border-radius: 18px"
    >
      <div class="flex flex-col items-center">
        <el-icon class="move-hover" color="white" size="12" @click="handleMove('UP')">
          <CaretTop />
        </el-icon>
        <div class="flex gap-3">
          <el-icon class="move-hover" color="white" size="12" @click="handleMove('LEFT')">
            <CaretLeft />
          </el-icon>
          <el-icon class="move-hover" color="white" size="12" @click="handleMove('RIGHT')">
            <CaretRight />
          </el-icon>
        </div>
        <el-icon class="move-hover" color="white" size="12" @click="handleMove('DOWN')">
          <CaretBottom />
        </el-icon>
      </div>
      <el-icon class="move-hover mt-5" color="white" size="20" @click="handleMove('ZOOM_IN')">
        <ZoomIn />
      </el-icon>
      <el-icon class="move-hover mt-5" color="white" size="20" @click="handleMove('ZOOM_OUT')">
        <zoomOut />
      </el-icon>
      <el-icon class="move-hover mt-5" color="white" size="24" @click="showTimePickDialog = true">
        <Timer />
      </el-icon>
    </div>
    <TimePickDialog v-model="showTimePickDialog" @confirm="handleTimePick" />
  </div>
</template>
<script lang="ts" setup>
import TimePickDialog from "./TimePickDialog.vue"
import {
  Timer,
  CaretTop,
  CaretLeft,
  CaretRight,
  CaretBottom,
  ZoomIn,
  ZoomOut
} from "@element-plus/icons-vue"
import { ElNotification } from "element-plus"
import { onDeactivated, onUnmounted, ref, watch } from "vue"
import { getUrlByIndexCode, getBackUrlByIndexCode } from "@/api-sub/system/video"
import { controlling } from "@/api-sub/system/video"
defineOptions({ name: "index" })

const props = defineProps({
  cameraIndexCode: {
    type: String,
    default: ""
  }
})

const show_playback = ref(false)
let hls = null
import Hls from "hls.js/dist/hls.light.js"
import { useTimeoutFn } from "@vueuse/core"
const video = ref(null)

watch(
  () => props.cameraIndexCode,
  val => {
    console.log("val")
    if (val) {
      play(val)
    }
  },
  {
    immediate: true
  }
)

function play(indexCode: string) {
  releaseVideo()
  getUrlByIndexCode({
    cameraIndexCode: indexCode,
    protocol: "hls"
  }).then(res => {
    if (Hls.isSupported()) {
      hls = new Hls()
      hls.loadSource(res?.url)
      hls.attachMedia(video.value)
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        console.log("加载成功")
        show_playback.value = true
      })
    } else if (video.value.canPlayType("application/vnd.apple.mpegURL")) {
      console.log("not support")
      video.value.src = res?.url
      video.value.load()
      video.value.play()
    }
  })
}

const showTimePickDialog = ref(false)
function handleTimePick(time) {
  console.log(time)
  if (time) {
    playBack(props.cameraIndexCode, time[0], time[1])
  }
}
function playBack(indexCode: string, beginTime?: string, endTime?: string) {
  getBackUrlByIndexCode({
    cameraIndexCode: indexCode,
    protocol: "hls",
    beginTime: beginTime,
    endTime: endTime
  }).then(res => {
    console.log(res)
    if (res.url) {
      releaseVideo()
      if (Hls.isSupported()) {
        hls = new Hls()
        hls.loadSource(res?.url)
        hls.attachMedia(video.value)
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          console.log("加载成功")
          show_playback.value = true
        })
      } else if (video.value.canPlayType("application/vnd.apple.mpegURL")) {
        console.log("not support")
        video.value.src = res?.url
        video.value.load()
        video.value.play()
      }
    } else {
      ElNotification.error("暂无回放视频")
    }
  })
}

function handleMove(direction: string) {
  controlling({
    cameraIndexCode: props.cameraIndexCode,
    action: 0,
    command: direction,
    speed: 50
  }).then(res => {
    console.log(res)
    // 移动100ms后停止
    useTimeoutFn(() => {
      controlling({
        cameraIndexCode: props.cameraIndexCode,
        action: 1,
        command: direction,
        speed: 50
      })
    }, 100)
  })
}

onUnmounted(releaseVideo)
onDeactivated(releaseVideo)

function releaseVideo() {
  show_playback.value = false
  video.value?.pause()
  hls?.destroy()
}
</script>
<style lang="scss" scoped>
.scVideo {
  width: 100%;
  height: 100%;
  position: relative;
  .move-hover {
    cursor: pointer;
    &:hover {
      color: #409eff;
    }
  }
}
</style>
