package cn.zhyinfo.service.impl;

import cn.zhyinfo.converter.OriginalVoucherCategoryConverter;
import cn.zhyinfo.mapper.OriginalVoucherCategoryMapper;
import cn.zhyinfo.model.entity.OriginalVoucherCategoryEntity;
import cn.zhyinfo.model.form.OriginalVoucherCategoryForm;
import cn.zhyinfo.model.vo.OriginalVoucherCategoryVO;
import cn.zhyinfo.service.OriginalVoucherCategoryService;
import cn.zhyinfo.util.LoginUserUtil;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 原始凭证分类业务实现。
 */
@Service
@RequiredArgsConstructor
public class OriginalVoucherCategoryServiceImpl extends ServiceImpl<OriginalVoucherCategoryMapper, OriginalVoucherCategoryEntity>
        implements OriginalVoucherCategoryService {

    private final OriginalVoucherCategoryConverter categoryConverter;

    @Override
    public List<OriginalVoucherCategoryVO> listAllOrdered() {
        List<OriginalVoucherCategoryEntity> list =
                list(Wrappers.<OriginalVoucherCategoryEntity>lambdaQuery()
                        .orderByAsc(OriginalVoucherCategoryEntity::getSortOrder)
                        .orderByAsc(OriginalVoucherCategoryEntity::getId));
        return categoryConverter.toVoList(list);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long addCategory(OriginalVoucherCategoryForm form) {
        OriginalVoucherCategoryEntity e = categoryConverter.fromForm(form);
        LocalDateTime now = LocalDateTime.now();
        e.setCreateTime(now);
        e.setUpdateTime(now);
        String operator = LoginUserUtil.getUsername();
        e.setCreateBy(operator);
        e.setUpdateBy(operator);
        save(e);
        return e.getId();
    }
}
