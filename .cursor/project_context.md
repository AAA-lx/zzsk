# 项目上下文记忆

> 最后更新: 2026-06-24

## 后端接口清单

- `POST /api/v1/engineeringSafetyAppraisal/page` — 工程安全鉴定分页 `EngineeringSafetyAppraisalController#pageAppraisals`
- `GET /api/v1/engineeringSafetyAppraisal/{id}` — 鉴定详情 `EngineeringSafetyAppraisalController#getAppraisal`
- `POST /api/v1/engineeringSafetyAppraisal/add` — 新增鉴定 `EngineeringSafetyAppraisalController#addAppraisal`
- `PUT /api/v1/engineeringSafetyAppraisal/{id}/update` — 更新鉴定 `EngineeringSafetyAppraisalController#updateAppraisal`
- `DELETE /api/v1/engineeringSafetyAppraisal/{ids}/delete` — 批量删除 `EngineeringSafetyAppraisalController#deleteAppraisals`
- 网关前缀：`/zhyinfo-zzsktest` + 上列路径；分页响应 `data` 内 `{ list, total }`（`PageData`）。

- `GET /api/v1/originalVoucherCategory/list` — 凭证分类列表（按 sort 升序）`OriginalVoucherCategoryController#listCategories`
- `POST /api/v1/originalVoucherCategory/add` — 新增分类 `OriginalVoucherCategoryController#addCategory`
- `POST /api/v1/originalVoucherAttachment/page` — 附件分页（body 须含 `categoryId`）`OriginalVoucherAttachmentController#pageAttachments`
- `GET /api/v1/originalVoucherAttachment/{id}` — 附件详情 `OriginalVoucherAttachmentController#getAttachment`
- `POST /api/v1/originalVoucherAttachment/add` — 新增附件 `OriginalVoucherAttachmentController#addAttachment`
- `PUT /api/v1/originalVoucherAttachment/{id}/update` — 更新附件 `OriginalVoucherAttachmentController#updateAttachment`
- `DELETE /api/v1/originalVoucherAttachment/{ids}/delete` — 批量删除（路径变量为逗号分隔 id）`OriginalVoucherAttachmentController#deleteAttachments`
- 网关前缀：`/zhyinfo-zzsktest` + 上列路径；分页响应 `data` 内 `{ list, total }`（`PageData`）。

## 可复用的后端方法/组件

- **`cn.zhyinfo.support.api.Result` / `PageData`** — 与前端 `code=00000` 解包一致的本模块统一响应体；若与平台 common-web 的 Result 对齐后可删除并替换 import。
- **`cn.zhyinfo.util.LoginUserUtil`** — 从 `SecurityContext` 取当前用户名（用于上传人、审计字段）。
- **DDL**：`engineering_safety_appraisal_pgsql.sql` / `engineering_safety_appraisal_mysql.sql`（工程安全鉴定台账）。
- **DDL**：`backend/zhyinfo-zzsktest-service/src/main/resources/sql/original_voucher_pgsql.sql`（分类表 + 附件表 + 示例数据）。

## 前端可复用组件

- **EngineeringSafetyAppraisalManagement** — 四管-工程安全鉴定台账（sc-table CRUD、评级/复检提醒、UploadFile 报告）；路径：`src/views/reservoirPlatform/safetyManagement/engineeringSafetyAppraisal/index.vue`；数字孪生首页菜单 `sg-4-1` 嵌入。
- **ReservoirPlatformHome** — 水库数字孪生大屏首页（顶部四全/四制/四预/四管、左侧动态菜单树）；路径：`src/views/reservoirPlatform/home/index.vue`；菜单数据：`src/views/reservoirPlatform/config/menuData.ts`；菜单页映射：`menuPageMap.ts`。
- **OriginalVoucherAttachmentManagement** — 原始凭证附件管理页（左右分栏、`index-container` 右侧、sc-table 分页用 table.js 默认、批量删、`operation`+`type`/`title`/`row` 与 userManage 范本对齐）；路径：`src/views/carbonVerificationSupport/originalVoucherAttachmentManagement/index.vue`。
- **AddCategoryDialog** — 仅新增分类；路径：同级 `components/AddCategoryDialog.vue`。
- **OriginalVoucherAttachmentDialog** — 新增/编辑/详情凭证 + `UploadFile`（v2/needName/不限大小与数量）；路径：同级 `components/OriginalVoucherAttachmentDialog.vue`。

## 前端 API / Hooks / 工具

- **`src/api/reservoirPlatform/engineeringSafetyAppraisal.ts`** — 鉴定 CRUD + `BUILDING_TYPE_OPTIONS` / `RATING_GRADE_OPTIONS`。
- **`src/api/carbonVerificationSupport/originalVoucherAttachment.ts`** — `listOriginalVoucherCategories`、`addOriginalVoucherCategory`、`pageOriginalVoucherAttachments`、`getOriginalVoucherAttachmentById`、`addOriginalVoucherAttachment`、`updateOriginalVoucherAttachment`、`deleteOriginalVoucherAttachments`；`PREFIX` 含 `/zhyinfo-zzsktest`。

## 静态路由

- 水库数字孪生：`/reservoirPlatform/home`（`remaining.ts`，全屏独立页）；业务子页 `reservoirPlatform.ts` → `/reservoirPlatform/safetyManagement/engineeringSafetyAppraisal`。
- 碳核查支撑：`src/router/modules/carbonVerificationSupport.ts`；父路径 `/carbonVerificationSupport`，子页「原始凭证附件管理」`/carbonVerificationSupport/originalVoucherAttachmentManagement`，`Rank.CarbonVerificationSupport`（`rank.ts` 枚举值 26）。

## 最近更新

- 2026-06-24: 实现工程安全鉴定管理全栈（DDL、REST、台账页与弹窗）；数字孪生首页菜单 `sg-4-1` 嵌入业务页。
- 2026-06-23: 新增水库数字孪生平台首页（四全/四制/四预/四管顶栏 + 左侧菜单树，四预暂空），路由 `/reservoirPlatform/home`。

- 2026-05-12: 原始凭证附件列表页按 list-page-crud-pattern 对齐：右侧 `index-container`、`showAddEditDialog`/`type`/`title`/`row`、sc-table 不传 page-size（沿用 table.js）；弹窗 watch immediate、API/注释补全。
- 2026-05-12: 实现原始凭证附件管理全栈：PostgreSQL DDL、zzsktest 分类/附件 REST、前端列表与弹窗、`api/carbonVerificationSupport/originalVoucherAttachment.ts`。
- 2026-05-12: 新增静态路由模块 `carbonVerificationSupport`（碳核查支撑 → 原始凭证附件管理），`Rank` 增加 `CarbonVerificationSupport = 26`。
- 2026-05-12: 新增视图目录 `carbonVerificationSupport/originalVoucherAttachmentManagement`（原始凭证附件管理），入口 `index.vue` 组件名 `OriginalVoucherAttachmentManagement`。
