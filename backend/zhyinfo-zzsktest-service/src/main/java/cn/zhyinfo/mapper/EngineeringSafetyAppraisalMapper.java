package cn.zhyinfo.mapper;

import cn.zhyinfo.model.entity.EngineeringSafetyAppraisalEntity;
import cn.zhyinfo.model.query.EngineeringSafetyAppraisalPageQuery;
import cn.zhyinfo.model.vo.EngineeringSafetyAppraisalVO;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 工程安全鉴定 Mapper。
 */
@Mapper
public interface EngineeringSafetyAppraisalMapper extends BaseMapper<EngineeringSafetyAppraisalEntity> {

    /**
     * 分页查询鉴定记录。
     */
    IPage<EngineeringSafetyAppraisalVO> selectAppraisalPage(
            Page<?> page, @Param("query") EngineeringSafetyAppraisalPageQuery query);
}
