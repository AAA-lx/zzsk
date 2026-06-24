/**
 * 水库平台 — 工程安全鉴定管理 API
 * 经网关访问 zhyinfo-zzsktest
 */
import { http } from "@/utils/http"
import { baseUrlApi } from "@/api"

const PREFIX = "/zhyinfo-zzsktest/api/v1/engineeringSafetyAppraisal"

/** 鉴定记录 VO */
export interface EngineeringSafetyAppraisalVO {
  id: string
  buildingName: string
  buildingType?: string
  commissionDate?: string
  appraisalDate: string
  appraisalOrg?: string
  conclusion?: string
  ratingGrade: string
  nextAppraisalDate?: string
  isCurrent?: number
  remark?: string
  attachmentJson?: string
  createTime?: string
}

/** 分页查询 */
export interface EngineeringSafetyAppraisalPageQuery {
  buildingName?: string
  ratingGrade?: string
  appraisalYear?: number
  isCurrent?: number
  pageNum?: number
  pageSize?: number
}

/** 新增/更新表单 */
export interface EngineeringSafetyAppraisalForm {
  buildingName: string
  buildingType?: string
  commissionDate?: string
  appraisalDate: string
  appraisalOrg?: string
  conclusion?: string
  ratingGrade: string
  nextAppraisalDate?: string
  isCurrent?: number
  remark?: string
  attachmentJson?: string
}

export interface AppraisalPageResult {
  list: EngineeringSafetyAppraisalVO[]
  total: number
}

/** 建筑物类型选项 */
export const BUILDING_TYPE_OPTIONS = [
  { label: "主坝", value: "MAIN_DAM" },
  { label: "副坝", value: "AUX_DAM" },
  { label: "溢洪道", value: "SPILLWAY" },
  { label: "渠首闸", value: "INTAKE_GATE" },
  { label: "输水洞", value: "OUTLET_TUNNEL" },
  { label: "其他", value: "OTHER" }
]

/** 评级等级选项 */
export const RATING_GRADE_OPTIONS = [
  { label: "一类坝", value: "CLASS_1" },
  { label: "二类坝", value: "CLASS_2" },
  { label: "三类坝", value: "CLASS_3" }
]

export function labelOfBuildingType(value?: string) {
  return BUILDING_TYPE_OPTIONS.find(o => o.value === value)?.label ?? value ?? "-"
}

export function labelOfRatingGrade(value?: string) {
  return RATING_GRADE_OPTIONS.find(o => o.value === value)?.label ?? value ?? "-"
}

/** 解包分页体（兼容 list / records 及一层 data 嵌套） */
function unwrapPagePayload(res: unknown): AppraisalPageResult {
  const root = (res ?? {}) as Record<string, unknown>
  const payload =
    root.list != null || root.records != null
      ? root
      : ((root.data as Record<string, unknown>) ?? root)
  const inner =
    payload.list != null || payload.records != null
      ? payload
      : ((payload.data as Record<string, unknown>) ?? payload)
  return {
    list: (inner.list ?? inner.records ?? []) as EngineeringSafetyAppraisalVO[],
    total: Number(inner.total ?? 0)
  }
}

/** 分页列表 */
export async function pageEngineeringSafetyAppraisals(
  data: EngineeringSafetyAppraisalPageQuery
): Promise<AppraisalPageResult> {
  const res = await http.post<unknown>(baseUrlApi(`${PREFIX}/page`), { data })
  return unwrapPagePayload(res)
}

/** 详情 */
export function getEngineeringSafetyAppraisalById(id: string) {
  return http.get<EngineeringSafetyAppraisalVO>(baseUrlApi(`${PREFIX}/${id}`))
}

/** 新增 */
export function addEngineeringSafetyAppraisal(data: EngineeringSafetyAppraisalForm) {
  return http.post<string>(baseUrlApi(`${PREFIX}/add`), { data })
}

/** 更新 */
export function updateEngineeringSafetyAppraisal(id: string, data: EngineeringSafetyAppraisalForm) {
  return http.put(baseUrlApi(`${PREFIX}/${id}/update`), { data })
}

/** 批量删除 */
export function deleteEngineeringSafetyAppraisals(ids: string) {
  return http.delete(baseUrlApi(`${PREFIX}/${ids}/delete`))
}
