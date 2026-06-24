package cn.zhyinfo.service;

import cn.zhyinfo.model.form.OriginalVoucherAttachmentForm;
import cn.zhyinfo.model.query.OriginalVoucherAttachmentPageQuery;
import cn.zhyinfo.model.vo.OriginalVoucherAttachmentVO;
import com.baomidou.mybatisplus.core.metadata.IPage;

/**
 * 原始凭证附件业务。
 */
public interface OriginalVoucherAttachmentService {

    /**
     * 分页查询。
     *
     * @param query 条件
     * @return 分页数据
     */
    IPage<OriginalVoucherAttachmentVO> pageAttachments(OriginalVoucherAttachmentPageQuery query);

    /**
     * 详情。
     *
     * @param id 主键
     * @return 详情，不存在则 null
     */
    OriginalVoucherAttachmentVO getById(Long id);

    /**
     * 新增。
     *
     * @param form 表单
     * @return 主键
     */
    Long addAttachment(OriginalVoucherAttachmentForm form);

    /**
     * 更新。
     *
     * @param id 主键
     * @param form 表单
     */
    void updateAttachment(Long id, OriginalVoucherAttachmentForm form);

    /**
     * 批量删除（幂等）。
     *
     * @param ids 主键列表
     */
    void deleteByIds(java.util.List<Long> ids);
}
