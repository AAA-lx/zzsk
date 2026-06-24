package cn.zhyinfo.model.form;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.io.Serializable;
import lombok.Data;

/**
 * 新增凭证分类表单。
 */
@Data
@Schema(description = "新增凭证分类表单")
public class OriginalVoucherCategoryForm implements Serializable {

    @NotBlank
    @Schema(description = "分类名称")
    private String name;

    @NotNull
    @Schema(description = "排序，越小越靠前")
    private Integer sortOrder;
}
