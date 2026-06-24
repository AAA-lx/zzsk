package cn.zhyinfo.service.impl;

import cn.zhyinfo.converter.OriginalVoucherAttachmentConverter;
import cn.zhyinfo.mapper.OriginalVoucherAttachmentMapper;
import cn.zhyinfo.mapper.OriginalVoucherCategoryMapper;
import cn.zhyinfo.model.entity.OriginalVoucherAttachmentEntity;
import cn.zhyinfo.model.entity.OriginalVoucherCategoryEntity;
import cn.zhyinfo.model.form.OriginalVoucherAttachmentForm;
import cn.zhyinfo.model.query.OriginalVoucherAttachmentPageQuery;
import cn.zhyinfo.model.vo.OriginalVoucherAttachmentVO;
import cn.zhyinfo.service.OriginalVoucherAttachmentService;
import cn.zhyinfo.util.LoginUserUtil;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 原始凭证附件业务实现。
 */
@Service
@RequiredArgsConstructor
public class OriginalVoucherAttachmentServiceImpl extends ServiceImpl<OriginalVoucherAttachmentMapper, OriginalVoucherAttachmentEntity>
        implements OriginalVoucherAttachmentService {

    private final OriginalVoucherCategoryMapper categoryMapper;
    private final OriginalVoucherAttachmentConverter attachmentConverter;

    @Override
    public IPage<OriginalVoucherAttachmentVO> pageAttachments(OriginalVoucherAttachmentPageQuery query) {
        long current = query.getPageNum() == null || query.getPageNum() < 1 ? 1L : query.getPageNum();
        long size = query.getPageSize() == null || query.getPageSize() < 1 ? 10L : query.getPageSize();
        if (size > 1000) {
            size = 1000;
        }
        Page<OriginalVoucherAttachmentVO> page = new Page<>(current, size);
        return baseMapper.selectVoucherPage(page, query);
    }

    @Override
    public OriginalVoucherAttachmentVO getById(Long id) {
        OriginalVoucherAttachmentEntity e = super.getById(id);
        if (e == null) {
            return null;
        }
        return attachmentConverter.toVo(e);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long addAttachment(OriginalVoucherAttachmentForm form) {
        requireCategory(form.getCategoryId());
        OriginalVoucherAttachmentEntity e = attachmentConverter.fromForm(form);
        LocalDateTime now = LocalDateTime.now();
        e.setUploadTime(now);
        e.setCreateTime(now);
        e.setUpdateTime(now);
        String operator = LoginUserUtil.getUsername();
        String uploader = operator == null || operator.isEmpty() ? "系统" : operator;
        e.setUploaderName(uploader);
        e.setCreateBy(operator);
        e.setUpdateBy(operator);
        save(e);
        return e.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateAttachment(Long id, OriginalVoucherAttachmentForm form) {
        OriginalVoucherAttachmentEntity old = super.getById(id);
        if (old == null) {
            throw new IllegalArgumentException("凭证不存在或已删除");
        }
        requireCategory(form.getCategoryId());
        boolean attachmentsChanged = !Objects.equals(old.getAttachmentJson(), form.getAttachmentJson());
        attachmentConverter.updateFromForm(old, form);
        LocalDateTime now = LocalDateTime.now();
        old.setUpdateTime(now);
        String operator = LoginUserUtil.getUsername();
        old.setUpdateBy(operator);
        if (attachmentsChanged) {
            old.setUploadTime(now);
        }
        updateById(old);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteByIds(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return;
        }
        removeByIds(ids);
    }

    private void requireCategory(Long categoryId) {
        OriginalVoucherCategoryEntity cat = categoryMapper.selectById(categoryId);
        if (cat == null) {
            throw new IllegalArgumentException("凭证分类不存在");
        }
    }

}
