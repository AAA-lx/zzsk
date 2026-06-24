package cn.zhyinfo.converter;

import cn.zhyinfo.model.entity.EngineeringSafetyAppraisalEntity;
import cn.zhyinfo.model.form.EngineeringSafetyAppraisalForm;
import cn.zhyinfo.model.vo.EngineeringSafetyAppraisalVO;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;

/**
 * 工程安全鉴定 Entity / Form / VO 转换。
 */
@Mapper(componentModel = "spring")
public interface EngineeringSafetyAppraisalConverter {

    EngineeringSafetyAppraisalVO toVo(EngineeringSafetyAppraisalEntity entity);

    EngineeringSafetyAppraisalEntity fromForm(EngineeringSafetyAppraisalForm form);

    void updateFromForm(@MappingTarget EngineeringSafetyAppraisalEntity entity, EngineeringSafetyAppraisalForm form);
}
