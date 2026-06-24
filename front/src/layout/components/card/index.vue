<template>
  <div class="card-stack-container">
    <transition-group name="fade">
      <div
        v-for="(card, index) in cards"
        :key="card.id"
        class="card-wrapper"
        :style="getCardStyle(index)"
        @click="removeCard(card.id)"
      >
        <div class="customerRepairCard fade-in">
          <div class="customerRepairCard-close">点击关闭此卡片</div>
          <div v-highlight v-html="DOMPurify.sanitize(marked.parse(card.content) as string)" />
        </div>
      </div>
    </transition-group>
  </div>
</template>
<script lang="ts" setup>
defineOptions({ name: "CustomerRepairCard" })
import { ref, onMounted, onBeforeUnmount } from "vue"
import { useUserStoreHook } from "@/store/modules/user"
import DOMPurify from "dompurify"
import { marked } from "marked"
import hljs from "highlight.js"
import "highlight.js/styles/a11y-dark.css"
const vHighlight = {
  mounted(el) {
    const blocks = el.querySelectorAll("pre code")
    blocks.forEach(block => {
      hljs.highlightBlock(block)
    })
  }
}
const cards = ref<any[]>([])
let eventSource: EventSource | null = null
let cardIdCounter = 1
onMounted(() => {
  connect()
})
onBeforeUnmount(() => {
  disconnect()
})

/** ---------------------sse--------------------------- */
function connect() {
  const clientId = useUserStoreHook()?.userId
  if (!clientId) {
    return
  }
  // 关闭旧连接
  if (eventSource) {
    eventSource.close()
  }
  // 创建连接（携带 clientId）
  eventSource = new EventSource(
    import.meta.env.VITE_API_BASEURL +
      "/zhyinfo-operation-manager/api/v1/sse/connect?clientId=" +
      encodeURIComponent(clientId)
  )
  // 连接成功
  eventSource.onopen = () => {
    console.log("SSE 连接已建立！", "event-connect")
  }
  // 收到普通消息-暂无此类消息
  // eventSource.onmessage = event => {
  //   console.log(`📢 普通消息: ${event}`)
  // }
  // {"eventId":"", "message":"" }
  eventSource.addEventListener("reminder", event => {
    try {
      const data = JSON.parse(event.data)
      addNewCard({ id: cardIdCounter++, content: data.message })
    } catch (err) {
      console.log(err)
      addNewCard({ id: cardIdCounter++, content: event.data })
    }
  })
  // 错误处理
  eventSource.onerror = err => {
    if (eventSource.readyState === EventSource.CLOSED) {
      // 5秒后重连
      setTimeout(() => {
        connect()
      }, 5000)
    } else {
      console.log("⚠️ 连接错误，浏览器将自动重试...", JSON.stringify(err))
    }
  }
}
function disconnect() {
  if (eventSource) {
    eventSource.close()
    eventSource = null
  }
}
window.addEventListener("beforeunload", () => {
  if (eventSource) {
    eventSource.close()
  }
})
// 添加新卡片
function addNewCard(msg: { id: number; content: string }) {
  // 将新卡片添加到数组开头
  cards.value.unshift(msg)

  // 限制最多显示5张卡片
  if (cards.value.length > 5) {
    cards.value = cards.value.slice(0, 5)
  }
}

// 移除卡片
function removeCard(id) {
  const index = cards.value.findIndex(card => card.id === id)
  if (index !== -1) {
    cards.value.splice(index, 1)
  }
}

function getCardStyle(index) {
  // 每张卡片比前一张缩小5%，并上移10px
  const scale = 1 - index * 0.05
  const yOffset = index * 10
  return {
    transform: `scale(${scale}) translateY(-${yOffset}px)`,
    zIndex: 10 - index
  }
}
</script>
<style lang="scss" scoped>
.card-stack-container {
  width: 300px;
  position: fixed;
  right: 50px;
  bottom: 300px;
  transform-origin: 0.5 0.5;
  z-index: 100;
  .card-wrapper {
    position: absolute;
    transition: all 0.3s ease;
    cursor: pointer;
    .customerRepairCard {
      position: relative;
      width: 300px;
      overflow-y: scroll;
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 10px 16px rgba(0, 0, 0, 0.3);
      padding: 16px;
      transition: all 0.3s ease;
      &::-webkit-scrollbar {
        display: none;
      }
      .customerRepairCard-close {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        color: white;
        background-color: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(1px);
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.3s, visibility 0.3s;
      }
      &:hover {
        transform: translateY(-2px);
        .customerRepairCard-close {
          opacity: 1;
          visibility: visible;
        }
      }

      .card-close {
        right: 0px;
        top: 0px;
        position: absolute;
        color: #f56c6c;
        font-size: 20px;
        cursor: pointer;
      }
    }
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-in {
  animation: fadeIn 0.5s ease;
}
</style>
