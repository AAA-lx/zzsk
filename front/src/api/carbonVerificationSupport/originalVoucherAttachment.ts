/**
 * 碳核查支撑 — 原始凭证附件管理
 *
 * 经网关访问微服务 zhyinfo-zzsktest，路径须带服务名前缀（与 vue-engineering-rules 一致）。
 */
import { http } from "@/utils/http"
import { baseUrlApi } from "@/api"

/** 分类资源前缀 */
const PREFIX_CATEGORY = "/zhyinfo-zzsktest/api/v1/originalVoucherCategory"
/** 附件资源前缀 */
const PREFIX_ATTACHMENT = "/zhyinfo-zzsktest/api/v1/originalVoucherAttachment"

/** 凭证分类列表项 */
export interface OriginalVoucherCategoryVO {
  /** 主键（Long 回传时按 string 使用更安全） */
  id: string
  name: string
  sortOrder: number
}

/** 新增分类请求体 */
export interface OriginalVoucherCategoryForm {
  name: string
  sortOrder: number
}

/** 附件列表/详情 VO */
export interface OriginalVoucherAttachmentVO {
  id: string
  categoryId: string
  fileName: string
  belongMonth: string
  uploaderName: string
  uploadTime: string
  remark?: string
  /** UploadFile needName + valueType=string 的 JSON */
  attachmentJson?: string
}

/**
 * 附件分页查询体：与 sc-table 合并后的对象包含 pageNum、pageSize；
 * categoryId 与左侧选中分类联动，为后端必选条件。
 */
export interface OriginalVoucherAttachmentPageQuery {
  categoryId?: string
  fileName?: string
  belongMonthStart?: string
  belongMonthEnd?: string
  pageNum?: number
  pageSize?: number
}

/** 附件新增/更新表单 */
export interface OriginalVoucherAttachmentForm {
  categoryId: string
  fileName: string
  belongMonth: string
  remark?: string
  attachmentJson?: string
}

/** 分页数据结构（与后端 PageData 一致，http 拦截后直出） */
export interface AttachmentPageResult {
  list: OriginalVoucherAttachmentVO[]
  total: number
}

/** 分类列表（按 sortOrder 升序） */
export function listOriginalVoucherCategories() {
  return http.get<OriginalVoucherCategoryVO[]>(baseUrlApi(`${PREFIX_CATEGORY}/list`))
}

/** 新增分类 */
export function addOriginalVoucherCategory(data: OriginalVoucherCategoryForm) {
  return http.post<string>(baseUrlApi(`${PREFIX_CATEGORY}/add`), { data })
}

/** 附件分页列表 */
export function pageOriginalVoucherAttachments(data: OriginalVoucherAttachmentPageQuery) {
  return http.post<AttachmentPageResult>(baseUrlApi(`${PREFIX_ATTACHMENT}/page`), { data })
}

/** 按主键查附件详情（编辑/详情弹窗） */
export function getOriginalVoucherAttachmentById(id: string) {
  return http.get<OriginalVoucherAttachmentVO>(baseUrlApi(`${PREFIX_ATTACHMENT}/${id}`))
}

/** 新增附件 */
export function addOriginalVoucherAttachment(data: OriginalVoucherAttachmentForm) {
  return http.post<string>(baseUrlApi(`${PREFIX_ATTACHMENT}/add`), { data })
}

/** 更新附件 */
export function updateOriginalVoucherAttachment(id: string, data: OriginalVoucherAttachmentForm) {
  return http.put(baseUrlApi(`${PREFIX_ATTACHMENT}/${id}/update`), { data })
}

/** 批量删除；ids 为逗号拼接的主键串，与后端路径 delete/{ids}/delete 一致 */
export function deleteOriginalVoucherAttachments(ids: string) {
  return http.delete(baseUrlApi(`${PREFIX_ATTACHMENT}/${ids}/delete`))
}
