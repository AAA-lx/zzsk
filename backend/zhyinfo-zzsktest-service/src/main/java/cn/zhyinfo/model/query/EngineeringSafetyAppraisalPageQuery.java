package cn.zhyinfo.model.query;

import io.swagger.v3.oas.annotations.media.Schema;
import java.io.Serializable;
import lombok.Data;

/**
 * 工程安全鉴定分页查询条件。
 */
@Data
@Schema(description = "工程安全鉴定分页查询")
public class EngineeringSafetyAppraisalPageQuery implements Serializable {

    @Schema(description = "建筑物名称模糊")
    private String buildingName;

    @Schema(description = "评级等级编码")
    private String ratingGrade;

    @Schema(description = "鉴定年度，如 2023")
    private Integer appraisalYear;

    @Schema(description = "鉴定日期起（服务层根据年度填充）")
    private java.time.LocalDate appraisalDateStart;

    @Schema(description = "鉴定日期止（服务层根据年度填充）")
    private java.time.LocalDate appraisalDateEnd;

    @Schema(description = "是否仅当前有效记录 1是")
    private Integer isCurrent;

    @Schema(description = "页码，从 1 开始")
    private Long pageNum = 1L;

    @Schema(description = "每页条数")
    private Long pageSize = 10L;
}
