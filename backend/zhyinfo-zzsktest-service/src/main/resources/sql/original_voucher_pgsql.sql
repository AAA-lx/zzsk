-- 原始凭证附件管理（PostgreSQL）
-- 目的：凭证分类 + 凭证附件主数据；依赖无；可重复执行请使用 IF NOT EXISTS
-- 仅示例数据：可按需注释掉 INSERT 段

CREATE TABLE IF NOT EXISTS original_voucher_category (
  id           BIGSERIAL PRIMARY KEY,
  name         VARCHAR(200) NOT NULL,
  sort_order   INTEGER      NOT NULL DEFAULT 0,
  create_time  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  create_by    VARCHAR(64)  DEFAULT NULL,
  update_time  TIMESTAMP    DEFAULT NULL,
  update_by    VARCHAR(64)  DEFAULT NULL
);

COMMENT ON TABLE original_voucher_category IS '原始凭证分类';
COMMENT ON COLUMN original_voucher_category.name IS '分类名称';
COMMENT ON COLUMN original_voucher_category.sort_order IS '展示排序，升序';

CREATE INDEX IF NOT EXISTS idx_original_voucher_category_sort ON original_voucher_category (sort_order, id);

CREATE TABLE IF NOT EXISTS original_voucher_attachment (
  id               BIGSERIAL PRIMARY KEY,
  category_id      BIGINT       NOT NULL REFERENCES original_voucher_category (id),
  file_name        VARCHAR(500) NOT NULL,
  belong_month     VARCHAR(7)   NOT NULL,
  uploader_name    VARCHAR(128) DEFAULT NULL,
  upload_time      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  remark           TEXT         DEFAULT NULL,
  attachment_json  TEXT         DEFAULT NULL,
  create_time      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  create_by        VARCHAR(64)  DEFAULT NULL,
  update_time      TIMESTAMP    DEFAULT NULL,
  update_by        VARCHAR(64)  DEFAULT NULL
);

COMMENT ON TABLE original_voucher_attachment IS '原始凭证附件记录';
COMMENT ON COLUMN original_voucher_attachment.category_id IS '所属凭证分类ID';
COMMENT ON COLUMN original_voucher_attachment.file_name IS '文件名称（业务录入）';
COMMENT ON COLUMN original_voucher_attachment.belong_month IS '所属年月 YYYY-MM';
COMMENT ON COLUMN original_voucher_attachment.uploader_name IS '上传人展示名';
COMMENT ON COLUMN original_voucher_attachment.attachment_json IS 'MinIO 附件 JSON 列表，与前端 UploadFile needName 一致';

CREATE INDEX IF NOT EXISTS idx_original_voucher_attachment_cat ON original_voucher_attachment (category_id);
CREATE INDEX IF NOT EXISTS idx_original_voucher_attachment_month ON original_voucher_attachment (category_id, belong_month);

-- 示例分类（无唯一约束：多次执行可能重复，联调后可手工清理）
INSERT INTO original_voucher_category (name, sort_order)
SELECT '电费凭证', 1 WHERE NOT EXISTS (SELECT 1 FROM original_voucher_category WHERE name = '电费凭证');
INSERT INTO original_voucher_category (name, sort_order)
SELECT '天然气凭证', 2 WHERE NOT EXISTS (SELECT 1 FROM original_voucher_category WHERE name = '天然气凭证');
INSERT INTO original_voucher_category (name, sort_order)
SELECT '煤炭采购凭证', 3 WHERE NOT EXISTS (SELECT 1 FROM original_voucher_category WHERE name = '煤炭采购凭证');
