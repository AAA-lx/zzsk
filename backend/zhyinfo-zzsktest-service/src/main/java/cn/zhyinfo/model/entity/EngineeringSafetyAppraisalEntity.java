package cn.zhyinfo.model.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

/**
 * 工程安全鉴定记录实体。
 */
@Data
@TableName("engineering_safety_appraisal")
public class EngineeringSafetyAppraisalEntity {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 建筑物名称 */
    @TableField("building_name")
    private String buildingName;

    /** 建筑物类型编码 */
    @TableField("building_type")
    private String buildingType;

    /** 投运日期 */
    @TableField("commission_date")
    private LocalDate commissionDate;

    /** 鉴定日期 */
    @TableField("appraisal_date")
    private LocalDate appraisalDate;

    /** 鉴定单位 */
    @TableField("appraisal_org")
    private String appraisalOrg;

    /** 鉴定结论 */
    private String conclusion;

    /** 评级等级编码 */
    @TableField("rating_grade")
    private String ratingGrade;

    /** 下次鉴定日期 */
    @TableField("next_appraisal_date")
    private LocalDate nextAppraisalDate;

    /** 是否当前有效记录：1 是，0 否 */
    @TableField("is_current")
    private Integer isCurrent;

    private String remark;

    /** 鉴定报告附件 JSON */
    @TableField("attachment_json")
    private String attachmentJson;

    @TableField("create_time")
    private LocalDateTime createTime;

    @TableField("create_by")
    private String createBy;

    @TableField("update_time")
    private LocalDateTime updateTime;

    @TableField("update_by")
    private String updateBy;
}
