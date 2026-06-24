package cn.zhyinfo.model.query;

import io.swagger.v3.oas.annotations.media.Schema;
import java.io.Serializable;
import lombok.Data;

/**
 * 凭证附件分页查询条件。
 */
@Data
@Schema(description = "原始凭证附件分页查询")
public class OriginalVoucherAttachmentPageQuery implements Serializable {

    @Schema(description = "分类ID（必选）")
    private Long categoryId;

    @Schema(description = "文件名称模糊")
    private String fileName;

    @Schema(description = "所属年月起 YYYY-MM（闭区间）")
    private String belongMonthStart;

    @Schema(description = "所属年月止 YYYY-MM（闭区间）")
    private String belongMonthEnd;

    @Schema(description = "页码，从 1 开始")
    private Long pageNum = 1L;

    @Schema(description = "每页条数")
    private Long pageSize = 10L;
}
