import { http } from "@/utils/http"
import { baseUrlApi } from "@/api"

const PREFIX = "/zhyinfo-system/api/v1/applicationDefinition"

export const applicationDefinitionDropDown = () => {
  return http.get(baseUrlApi(`${PREFIX}/dropdown`))
}
