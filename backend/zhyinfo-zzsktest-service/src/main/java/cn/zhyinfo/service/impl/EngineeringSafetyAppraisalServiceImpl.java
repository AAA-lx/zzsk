package cn.zhyinfo.service.impl;

import cn.zhyinfo.converter.EngineeringSafetyAppraisalConverter;
import cn.zhyinfo.mapper.EngineeringSafetyAppraisalMapper;
import cn.zhyinfo.model.entity.EngineeringSafetyAppraisalEntity;
import cn.zhyinfo.model.form.EngineeringSafetyAppraisalForm;
import cn.zhyinfo.model.query.EngineeringSafetyAppraisalPageQuery;
import cn.zhyinfo.model.vo.EngineeringSafetyAppraisalVO;
import cn.zhyinfo.service.EngineeringSafetyAppraisalService;
import cn.zhyinfo.util.LoginUserUtil;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 工程安全鉴定业务实现。
 */
@Service
@RequiredArgsConstructor
public class EngineeringSafetyAppraisalServiceImpl
        extends ServiceImpl<EngineeringSafetyAppraisalMapper, EngineeringSafetyAppraisalEntity>
        implements EngineeringSafetyAppraisalService {

    private final EngineeringSafetyAppraisalConverter appraisalConverter;

    @Override
    public IPage<EngineeringSafetyAppraisalVO> pageAppraisals(EngineeringSafetyAppraisalPageQuery query) {
        fillAppraisalYearRange(query);
        long current = query.getPageNum() == null || query.getPageNum() < 1 ? 1L : query.getPageNum();
        long size = query.getPageSize() == null || query.getPageSize() < 1 ? 10L : query.getPageSize();
        if (size > 1000) {
            size = 1000;
        }
        Page<EngineeringSafetyAppraisalVO> page = new Page<>(current, size);
        return baseMapper.selectAppraisalPage(page, query);
    }

    @Override
    public EngineeringSafetyAppraisalVO getById(Long id) {
        EngineeringSafetyAppraisalEntity entity = super.getById(id);
        if (entity == null) {
            return null;
        }
        return appraisalConverter.toVo(entity);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long addAppraisal(EngineeringSafetyAppraisalForm form) {
        EngineeringSafetyAppraisalEntity entity = appraisalConverter.fromForm(form);
        normalizeCurrentFlag(entity);
        LocalDateTime now = LocalDateTime.now();
        entity.setCreateTime(now);
        entity.setUpdateTime(now);
        String operator = LoginUserUtil.getUsername();
        entity.setCreateBy(operator);
        entity.setUpdateBy(operator);
        save(entity);
        if (Integer.valueOf(1).equals(entity.getIsCurrent())) {
            clearOtherCurrentRecords(entity.getBuildingName(), entity.getId());
        }
        return entity.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateAppraisal(Long id, EngineeringSafetyAppraisalForm form) {
        EngineeringSafetyAppraisalEntity old = super.getById(id);
        if (old == null) {
            throw new IllegalArgumentException("鉴定记录不存在或已删除");
        }
        appraisalConverter.updateFromForm(old, form);
        normalizeCurrentFlag(old);
        old.setUpdateTime(LocalDateTime.now());
        old.setUpdateBy(LoginUserUtil.getUsername());
        updateById(old);
        if (Integer.valueOf(1).equals(old.getIsCurrent())) {
            clearOtherCurrentRecords(old.getBuildingName(), old.getId());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteByIds(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return;
        }
        removeByIds(ids);
    }

    /** 鉴定年度转日期闭区间，避免 SQL 方言差异 */
    private void fillAppraisalYearRange(EngineeringSafetyAppraisalPageQuery query) {
        if (query.getAppraisalYear() == null) {
            return;
        }
        query.setAppraisalDateStart(LocalDate.of(query.getAppraisalYear(), 1, 1));
        query.setAppraisalDateEnd(LocalDate.of(query.getAppraisalYear(), 12, 31));
    }

    /** 默认当前有效 */
    private void normalizeCurrentFlag(EngineeringSafetyAppraisalEntity entity) {
        if (entity.getIsCurrent() == null) {
            entity.setIsCurrent(1);
        }
    }

    /** 同一建筑物仅保留一条当前有效鉴定 */
    private void clearOtherCurrentRecords(String buildingName, Long keepId) {
        if (buildingName == null || buildingName.isBlank()) {
            return;
        }
        LambdaUpdateWrapper<EngineeringSafetyAppraisalEntity> wrapper = new LambdaUpdateWrapper<>();
        wrapper.eq(EngineeringSafetyAppraisalEntity::getBuildingName, buildingName)
                .ne(EngineeringSafetyAppraisalEntity::getId, keepId)
                .eq(EngineeringSafetyAppraisalEntity::getIsCurrent, 1)
                .set(EngineeringSafetyAppraisalEntity::getIsCurrent, 0)
                .set(EngineeringSafetyAppraisalEntity::getUpdateTime, LocalDateTime.now());
        update(wrapper);
    }
}
