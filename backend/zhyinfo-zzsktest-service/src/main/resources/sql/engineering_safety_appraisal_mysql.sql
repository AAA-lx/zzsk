-- 工程安全鉴定管理（MySQL）
-- 目的：四管-安全管理-工程安全鉴定台账；依赖无；可重复执行请使用 IF NOT EXISTS

CREATE TABLE IF NOT EXISTS engineering_safety_appraisal (
  id                   BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  building_name        VARCHAR(200) NOT NULL COMMENT '建筑物名称',
  building_type        VARCHAR(64)  DEFAULT NULL COMMENT '建筑物类型编码',
  commission_date      DATE         DEFAULT NULL COMMENT '投运日期',
  appraisal_date       DATE         NOT NULL COMMENT '鉴定日期',
  appraisal_org        VARCHAR(200) DEFAULT NULL COMMENT '鉴定单位',
  conclusion           TEXT         DEFAULT NULL COMMENT '鉴定结论',
  rating_grade         VARCHAR(32)  NOT NULL COMMENT '评级等级编码',
  next_appraisal_date  DATE         DEFAULT NULL COMMENT '下次鉴定日期',
  is_current           TINYINT      NOT NULL DEFAULT 1 COMMENT '是否当前有效 1是 0否',
  remark               TEXT         DEFAULT NULL COMMENT '备注',
  attachment_json      TEXT         DEFAULT NULL COMMENT '鉴定报告附件 JSON',
  create_time          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  create_by            VARCHAR(64)  DEFAULT NULL,
  update_time          DATETIME     DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  update_by            VARCHAR(64)  DEFAULT NULL,
  KEY idx_eng_safety_appraisal_building (building_name),
  KEY idx_eng_safety_appraisal_date (appraisal_date),
  KEY idx_eng_safety_appraisal_grade (rating_grade)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工程安全鉴定记录';
