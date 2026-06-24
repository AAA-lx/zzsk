package cn.zhyinfo.model.vo;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import java.io.Serializable;
import java.time.LocalDateTime;
import lombok.Data;

/**
 * 凭证附件列表/详情展示。
 */
@Data
@Schema(description = "原始凭证附件")
public class OriginalVoucherAttachmentVO implements Serializable {

    @Schema(description = "主键")
    private Long id;

    @Schema(description = "分类ID")
    private Long categoryId;

    @Schema(description = "文件名称")
    private String fileName;

    @Schema(description = "所属年月 YYYY-MM")
    private String belongMonth;

    @Schema(description = "上传人")
    private String uploaderName;

    @Schema(description = "上传时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime uploadTime;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "附件 JSON（含 documentId/url 等）")
    private String attachmentJson;
}
