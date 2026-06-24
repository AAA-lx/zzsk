package cn.zhyinfo.model.vo;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

/**
 * 工程安全鉴定列表/详情展示。
 */
@Data
@Schema(description = "工程安全鉴定")
public class EngineeringSafetyAppraisalVO implements Serializable {

    @Schema(description = "主键")
    private Long id;

    @Schema(description = "建筑物名称")
    private String buildingName;

    @Schema(description = "建筑物类型编码")
    private String buildingType;

    @Schema(description = "投运日期")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate commissionDate;

    @Schema(description = "鉴定日期")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate appraisalDate;

    @Schema(description = "鉴定单位")
    private String appraisalOrg;

    @Schema(description = "鉴定结论")
    private String conclusion;

    @Schema(description = "评级等级编码")
    private String ratingGrade;

    @Schema(description = "下次鉴定日期")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate nextAppraisalDate;

    @Schema(description = "是否当前有效 1是 0否")
    private Integer isCurrent;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "鉴定报告附件 JSON")
    private String attachmentJson;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;
}
