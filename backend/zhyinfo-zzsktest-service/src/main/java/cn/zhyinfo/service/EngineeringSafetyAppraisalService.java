package cn.zhyinfo.service;

import cn.zhyinfo.model.form.EngineeringSafetyAppraisalForm;
import cn.zhyinfo.model.query.EngineeringSafetyAppraisalPageQuery;
import cn.zhyinfo.model.vo.EngineeringSafetyAppraisalVO;
import com.baomidou.mybatisplus.core.metadata.IPage;
import java.util.List;

/**
 * 工程安全鉴定业务接口。
 */
public interface EngineeringSafetyAppraisalService {

    /**
     * 分页查询鉴定记录。
     *
     * @param query 筛选条件
     * @return 分页结果
     */
    IPage<EngineeringSafetyAppraisalVO> pageAppraisals(EngineeringSafetyAppraisalPageQuery query);

    /**
     * 按主键查询详情。
     *
     * @param id 主键
     * @return 详情，不存在返回 null
     */
    EngineeringSafetyAppraisalVO getById(Long id);

    /**
     * 新增鉴定记录。
     *
     * @param form 表单
     * @return 新主键
     */
    Long addAppraisal(EngineeringSafetyAppraisalForm form);

    /**
     * 更新鉴定记录。
     *
     * @param id 主键
     * @param form 表单
     */
    void updateAppraisal(Long id, EngineeringSafetyAppraisalForm form);

    /**
     * 批量删除。
     *
     * @param ids 主键列表
     */
    void deleteByIds(List<Long> ids);
}
