package cn.zhyinfo.mapper;

import cn.zhyinfo.model.query.OriginalVoucherAttachmentPageQuery;
import cn.zhyinfo.model.vo.OriginalVoucherAttachmentVO;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import cn.zhyinfo.model.entity.OriginalVoucherAttachmentEntity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 原始凭证附件 Mapper。
 */
@Mapper
public interface OriginalVoucherAttachmentMapper extends BaseMapper<OriginalVoucherAttachmentEntity> {

    /**
     * 分页查询附件列表（动态条件）。
     */
    IPage<OriginalVoucherAttachmentVO> selectVoucherPage(
            Page<?> page, @Param("query") OriginalVoucherAttachmentPageQuery query);
}
