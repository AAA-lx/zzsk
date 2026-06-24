package cn.zhyinfo.converter;

import cn.zhyinfo.model.entity.OriginalVoucherAttachmentEntity;
import cn.zhyinfo.model.form.OriginalVoucherAttachmentForm;
import cn.zhyinfo.model.vo.OriginalVoucherAttachmentVO;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;

/**
 * 原始凭证附件 Entity / Form / VO 转换。
 */
@Mapper(componentModel = "spring")
public interface OriginalVoucherAttachmentConverter {

    OriginalVoucherAttachmentVO toVo(OriginalVoucherAttachmentEntity entity);

    OriginalVoucherAttachmentEntity fromForm(OriginalVoucherAttachmentForm form);

    void updateFromForm(@MappingTarget OriginalVoucherAttachmentEntity entity, OriginalVoucherAttachmentForm form);
}
