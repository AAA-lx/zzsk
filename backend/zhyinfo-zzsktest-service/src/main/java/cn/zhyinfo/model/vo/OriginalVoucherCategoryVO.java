package cn.zhyinfo.model.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import java.io.Serializable;
import lombok.Data;

/**
 * 凭证分类列表展示。
 */
@Data
@Schema(description = "原始凭证分类")
public class OriginalVoucherCategoryVO implements Serializable {

    @Schema(description = "主键")
    private Long id;

    @Schema(description = "分类名称")
    private String name;

    @Schema(description = "排序号")
    private Integer sortOrder;
}
