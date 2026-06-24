package cn.zhyinfo.model.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import java.time.LocalDateTime;
import lombok.Data;

/**
 * 原始凭证附件记录表实体。
 */
@Data
@TableName("original_voucher_attachment")
public class OriginalVoucherAttachmentEntity {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 所属凭证分类 */
    @TableField("category_id")
    private Long categoryId;

    /** 业务文件名称 */
    @TableField("file_name")
    private String fileName;

    /** 所属年月 YYYY-MM */
    @TableField("belong_month")
    private String belongMonth;

    /** 上传人展示名 */
    @TableField("uploader_name")
    private String uploaderName;

    @TableField("upload_time")
    private LocalDateTime uploadTime;

    private String remark;

    /** MinIO 附件明细 JSON */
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
