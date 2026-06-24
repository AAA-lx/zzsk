import { http } from "@/utils/http"
import { baseUrlApi } from "@/api"

const PREFIX = "/zhyinfo-auth/auth"

export const authLoginDing = (type: number) => {
  return http.get(baseUrlApi(`${PREFIX}/dingTalk/${type}/login`))
}

export const authLoginDingKey = (key: string) => {
  return http.get(baseUrlApi(`${PREFIX}/dingTalk/${key}/ding`))
}
