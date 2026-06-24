package cn.zhyinfo.model.form;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.io.Serializable;
import lombok.Data;

/**
 * 凭证附件新增/更新表单。
 */
@Data
@Schema(description = "原始凭证附件表单")
public class OriginalVoucherAttachmentForm implements Serializable {

    @NotNull
    @Schema(description = "所属分类ID")
    private Long categoryId;

    @NotBlank
    @Schema(description = "文件名称")
    private String fileName;

    @NotBlank
    @Schema(description = "所属年月 YYYY-MM")
    private String belongMonth;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "附件 JSON 串（前端 UploadFile needName 结果）")
    private String attachmentJson;
}
