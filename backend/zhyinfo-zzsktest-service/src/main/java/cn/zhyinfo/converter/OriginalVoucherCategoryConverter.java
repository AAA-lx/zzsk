package cn.zhyinfo.converter;

import cn.zhyinfo.model.entity.OriginalVoucherCategoryEntity;
import cn.zhyinfo.model.form.OriginalVoucherCategoryForm;
import cn.zhyinfo.model.vo.OriginalVoucherCategoryVO;
import java.util.List;
import org.mapstruct.Mapper;

/**
 * 原始凭证分类 Entity / Form / VO 转换。
 */
@Mapper(componentModel = "spring")
public interface OriginalVoucherCategoryConverter {

    OriginalVoucherCategoryVO toVo(OriginalVoucherCategoryEntity entity);

    List<OriginalVoucherCategoryVO> toVoList(List<OriginalVoucherCategoryEntity> entities);

    OriginalVoucherCategoryEntity fromForm(OriginalVoucherCategoryForm form);
}
