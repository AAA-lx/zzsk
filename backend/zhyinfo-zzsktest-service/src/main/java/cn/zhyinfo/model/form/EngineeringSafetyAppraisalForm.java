package cn.zhyinfo.model.form;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.io.Serializable;
import java.time.LocalDate;
import lombok.Data;

/**
 * 工程安全鉴定新增/更新表单。
 */
@Data
@Schema(description = "工程安全鉴定表单")
public class EngineeringSafetyAppraisalForm implements Serializable {

    @NotBlank
    @Schema(description = "建筑物名称")
    private String buildingName;

    @Schema(description = "建筑物类型编码")
    private String buildingType;

    @Schema(description = "投运日期")
    private LocalDate commissionDate;

    @NotNull
    @Schema(description = "鉴定日期")
    private LocalDate appraisalDate;

    @Schema(description = "鉴定单位")
    private String appraisalOrg;

    @Schema(description = "鉴定结论")
    private String conclusion;

    @NotBlank
    @Schema(description = "评级等级编码")
    private String ratingGrade;

    @Schema(description = "下次鉴定日期")
    private LocalDate nextAppraisalDate;

    @Schema(description = "是否当前有效记录 1是 0否")
    private Integer isCurrent;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "鉴定报告附件 JSON")
    private String attachmentJson;
}
