package cn.zhyinfo.service;

import cn.zhyinfo.model.form.OriginalVoucherCategoryForm;
import cn.zhyinfo.model.vo.OriginalVoucherCategoryVO;
import java.util.List;

/**
 * 原始凭证分类业务。
 */
public interface OriginalVoucherCategoryService {

    /**
     * 按排序返回全部分类。
     *
     * @return 分类列表
     */
    List<OriginalVoucherCategoryVO> listAllOrdered();

    /**
     * 新增分类。
     *
     * @param form 表单
     * @return 新建主键
     */
    Long addCategory(OriginalVoucherCategoryForm form);
}
