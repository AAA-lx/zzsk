-- 工程安全鉴定管理（PostgreSQL）
-- 目的：四管-安全管理-工程安全鉴定台账；依赖无；可重复执行请使用 IF NOT EXISTS

CREATE TABLE IF NOT EXISTS engineering_safety_appraisal (
  id                   BIGSERIAL PRIMARY KEY,
  building_name        VARCHAR(200) NOT NULL,
  building_type        VARCHAR(64)  DEFAULT NULL,
  commission_date      DATE         DEFAULT NULL,
  appraisal_date       DATE         NOT NULL,
  appraisal_org        VARCHAR(200) DEFAULT NULL,
  conclusion           TEXT         DEFAULT NULL,
  rating_grade         VARCHAR(32)  NOT NULL,
  next_appraisal_date  DATE         DEFAULT NULL,
  is_current           SMALLINT     NOT NULL DEFAULT 1,
  remark               TEXT         DEFAULT NULL,
  attachment_json      TEXT         DEFAULT NULL,
  create_time          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  create_by            VARCHAR(64)  DEFAULT NULL,
  update_time          TIMESTAMP    DEFAULT NULL,
  update_by            VARCHAR(64)  DEFAULT NULL
);

COMMENT ON TABLE engineering_safety_appraisal IS '工程安全鉴定记录';
COMMENT ON COLUMN engineering_safety_appraisal.building_name IS '建筑物名称';
COMMENT ON COLUMN engineering_safety_appraisal.building_type IS '建筑物类型编码';
COMMENT ON COLUMN engineering_safety_appraisal.commission_date IS '投运日期';
COMMENT ON COLUMN engineering_safety_appraisal.appraisal_date IS '鉴定日期';
COMMENT ON COLUMN engineering_safety_appraisal.appraisal_org IS '鉴定单位';
COMMENT ON COLUMN engineering_safety_appraisal.conclusion IS '鉴定结论';
COMMENT ON COLUMN engineering_safety_appraisal.rating_grade IS '评级等级编码';
COMMENT ON COLUMN engineering_safety_appraisal.next_appraisal_date IS '下次鉴定日期（复检提醒）';
COMMENT ON COLUMN engineering_safety_appraisal.is_current IS '是否当前有效记录 1是 0否';
COMMENT ON COLUMN engineering_safety_appraisal.attachment_json IS '鉴定报告附件 JSON';

CREATE INDEX IF NOT EXISTS idx_eng_safety_appraisal_building ON engineering_safety_appraisal (building_name);
CREATE INDEX IF NOT EXISTS idx_eng_safety_appraisal_date ON engineering_safety_appraisal (appraisal_date DESC);
CREATE INDEX IF NOT EXISTS idx_eng_safety_appraisal_grade ON engineering_safety_appraisal (rating_grade);

-- 示例数据（幂等：按建筑物+鉴定日期判断）
INSERT INTO engineering_safety_appraisal (
  building_name, building_type, commission_date, appraisal_date, appraisal_org,
  conclusion, rating_grade, next_appraisal_date, is_current, remark
)
SELECT
  '主坝', 'MAIN_DAM', DATE '1985-06-01', DATE '2023-09-15', '河南省水利工程质量检测中心',
  '主坝运行状况总体正常，局部渗流监测值略有上升，建议加强观测。', 'CLASS_2',
  DATE '2028-09-15', 1, '示例数据'
WHERE NOT EXISTS (
  SELECT 1 FROM engineering_safety_appraisal
  WHERE building_name = '主坝' AND appraisal_date = DATE '2023-09-15'
);
