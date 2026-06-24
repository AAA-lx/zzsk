package cn.zhyinfo.controller;

import cn.zhyinfo.common.result.PageResult;
import cn.zhyinfo.common.result.Result;
import cn.zhyinfo.common.result.ResultCode;
import cn.zhyinfo.model.form.EngineeringSafetyAppraisalForm;
import cn.zhyinfo.model.query.EngineeringSafetyAppraisalPageQuery;
import cn.zhyinfo.model.vo.EngineeringSafetyAppraisalVO;
import cn.zhyinfo.service.EngineeringSafetyAppraisalService;
import com.baomidou.mybatisplus.core.metadata.IPage;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.Arrays;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 工程安全鉴定管理接口（四管-安全管理）。
 */
@Tag(name = "工程安全鉴定管理")
@RestController
@RequestMapping("/api/v1/engineeringSafetyAppraisal")
@RequiredArgsConstructor
public class EngineeringSafetyAppraisalController {

    private final EngineeringSafetyAppraisalService engineeringSafetyAppraisalService;

    /**
     * 分页查询鉴定台账。
     *
     * @param query 筛选条件
     * @return 分页数据
     */
    @Operation(summary = "鉴定记录分页")
    @PostMapping("/page")
    public PageResult<EngineeringSafetyAppraisalVO> pageAppraisals(
            @RequestBody EngineeringSafetyAppraisalPageQuery query) {
        IPage<EngineeringSafetyAppraisalVO> page = engineeringSafetyAppraisalService.pageAppraisals(query);
        return PageResult.success(page);
    }

    /**
     * 鉴定详情。
     *
     * @param id 主键
     * @return 详情
     */
    @Operation(summary = "鉴定详情")
    @GetMapping("/{id}")
    public Result<EngineeringSafetyAppraisalVO> getAppraisal(
            @Parameter(description = "主键ID") @PathVariable("id") Long id) {
        EngineeringSafetyAppraisalVO vo = engineeringSafetyAppraisalService.getById(id);
        if (vo == null) {
            return Result.failed(ResultCode.RESOURCE_NOT_FOUND, "记录不存在");
        }
        return Result.success(vo);
    }

    /**
     * 新增鉴定记录。
     *
     * @param form 表单
     * @return 新主键
     */
    @Operation(summary = "新增鉴定")
    @PostMapping("/add")
    public Result<Long> addAppraisal(@Valid @RequestBody EngineeringSafetyAppraisalForm form) {
        return Result.success(engineeringSafetyAppraisalService.addAppraisal(form));
    }

    /**
     * 更新鉴定记录。
     *
     * @param id 主键
     * @param form 表单
     * @return 空
     */
    @Operation(summary = "更新鉴定")
    @PutMapping("/{id}/update")
    public Result<Void> updateAppraisal(
            @Parameter(description = "主键ID") @PathVariable("id") Long id,
            @Valid @RequestBody EngineeringSafetyAppraisalForm form) {
        engineeringSafetyAppraisalService.updateAppraisal(id, form);
        return Result.success();
    }

    /**
     * 批量删除。
     *
     * @param ids 逗号分隔主键
     * @return 空
     */
    @Operation(summary = "批量删除鉴定")
    @DeleteMapping("/{ids}/delete")
    public Result<Void> deleteAppraisals(@Parameter(description = "主键，逗号分隔") @PathVariable("ids") String ids) {
        List<Long> idList = Arrays.stream(ids.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(Long::valueOf)
                .toList();
        engineeringSafetyAppraisalService.deleteByIds(idList);
        return Result.success();
    }
}
