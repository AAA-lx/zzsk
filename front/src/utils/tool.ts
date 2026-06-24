import CryptoJS from "crypto-js"

/** 常用加解密 */
export const crypto = {
  // MD5加密
  MD5(data) {
    return CryptoJS.MD5(data).toString()
  },
  // BASE64加解密
  BASE64: {
    encrypt(data: String) {
      return CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(data))
    },
    decrypt(cipher: String) {
      return CryptoJS.enc.Base64.parse(cipher).toString(CryptoJS.enc.Utf8)
    }
  },
  // AES加解密
  AES: {
    encrypt(data: string, secretKey: string) {
      if (secretKey.length % 8 != 0) {
        console.warn("[SCUI error]: 秘钥长度需为8的倍数，否则解密将会失败。")
      }
      const result = CryptoJS.AES.encrypt(data, secretKey).toString()
      return CryptoJS.enc.Base64.stringify(CryptoJS.enc.Base64.parse(result))
    },
    decrypt(word, secretKey) {
      const base64 = CryptoJS.enc.Base64.parse(word)
      const data = CryptoJS.enc.Base64.stringify(base64)
      return CryptoJS.AES.decrypt(data, secretKey).toString(CryptoJS.enc.Utf8)
    }
  }
}
import { sm2, sm3 } from "sm-crypto"
import { PureHttpRequestConfig } from "@/utils/http/types"
export const smSignature = (config: PureHttpRequestConfig) => {
  // 配置客户端密钥（需与后端一致）
  const privateKey = import.meta.env.VITE_PRIVATE_KEY
  const userId = import.meta.env.VITE_USER_ID // 目前固定用户ID

  // 生成签名所需参数
  const method = config.method.toUpperCase() // get post 等
  const path = removeFirstPathSegment(config.url)
  const query = getQuery(config.params)
  const timestamp = Date.now()
  const nonce = Math.random().toString(36).slice(2, 10)

  // 获取请求体（如果是 GET 请求则为空）
  const requestBody = config.data

  // 计算请求体 SM3 哈希
  const bodyHash = requestBody ? sm3(JSON.stringify(requestBody)) : ""

  // 构建待签名字符串（格式必须与后端一致）
  const dataToSign = [method, path, query, bodyHash, timestamp, nonce].join("|")

  // 生成 SM2 签名
  const signature = sm2.doSignature(dataToSign, privateKey, {
    userId,
    hash: true, // 自动对 dataToSign 做 SM3 哈希
    der: true // 返回 DER 格式签名
  })

  // 设置请求头
  config.headers["X-Sign"] = signature
  config.headers["X-Timestamp"] = timestamp.toString()
  config.headers["X-Nonce"] = nonce
}
function removeFirstPathSegment(path) {
  const apiIndex = path.indexOf("/api")
  return apiIndex >= 0 ? path.slice(apiIndex) : path
}
function getQuery(params: object) {
  if (!params) {
    return ""
  }

  if (Object.keys(params).length === 0) {
    return ""
  }

  const arr = []
  for (let [k, v] of Object.entries(params)) {
    console.log(`${JSON.stringify(k)}: ${JSON.stringify(v)}`)
    arr.push(`${k}=${v}`)
  }

  return arr.join("&")
}
