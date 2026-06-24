package cn.zhyinfo.controller;

import cn.zhyinfo.common.result.PageResult;
import cn.zhyinfo.common.result.Result;
import cn.zhyinfo.common.result.ResultCode;
import cn.zhyinfo.model.form.OriginalVoucherAttachmentForm;
import cn.zhyinfo.model.query.OriginalVoucherAttachmentPageQuery;
import cn.zhyinfo.model.vo.OriginalVoucherAttachmentVO;
import cn.zhyinfo.service.OriginalVoucherAttachmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.Arrays;
import java.util.Collections;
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
 * 原始凭证附件接口。
 */
@Tag(name = "原始凭证附件")
@RestController
@RequestMapping("/api/v1/originalVoucherAttachment")
@RequiredArgsConstructor
public class OriginalVoucherAttachmentController {

    private final OriginalVoucherAttachmentService originalVoucherAttachmentService;

    /**
     * 分页查询附件。
     *
     * @param query 条件（categoryId 必选）
     * @return 分页数据
     */
    @Operation(summary = "附件分页")
    @PostMapping("/page")
    public PageResult<OriginalVoucherAttachmentVO> pageAttachments(
            @RequestBody OriginalVoucherAttachmentPageQuery query) {
        if (query.getCategoryId() == null) {
            PageResult<OriginalVoucherAttachmentVO> r = new PageResult<>();
            r.setCode(ResultCode.PARAM_ERROR.getCode());
            r.setMsg("请先选择凭证分类");
            r.setData(new PageResult.Data<>(Collections.emptyList(), 0L));
            return r;
        }
        return PageResult.success(originalVoucherAttachmentService.pageAttachments(query));
    }

    /**
     * 附件详情。
     *
     * @param id 主键
     * @return 详情
     */
    @Operation(summary = "附件详情")
    @GetMapping("/{id}")
    public Result<OriginalVoucherAttachmentVO> getAttachment(
            @Parameter(description = "主键ID") @PathVariable("id") Long id) {
        OriginalVoucherAttachmentVO vo = originalVoucherAttachmentService.getById(id);
        if (vo == null) {
            return Result.failed(ResultCode.RESOURCE_NOT_FOUND, "记录不存在");
        }
        return Result.success(vo);
    }

    /**
     * 新增附件。
     *
     * @param form 表单
     * @return 新主键
     */
    @Operation(summary = "新增附件")
    @PostMapping("/add")
    public Result<Long> addAttachment(@Valid @RequestBody OriginalVoucherAttachmentForm form) {
        return Result.success(originalVoucherAttachmentService.addAttachment(form));
    }

    /**
     * 更新附件。
     *
     * @param id 主键
     * @param form 表单
     * @return 空
     */
    @Operation(summary = "更新附件")
    @PutMapping("/{id}/update")
    public Result<Void> updateAttachment(
            @Parameter(description = "主键ID") @PathVariable("id") Long id,
            @Valid @RequestBody OriginalVoucherAttachmentForm form) {
        originalVoucherAttachmentService.updateAttachment(id, form);
        return Result.success();
    }

    /**
     * 批量删除，路径变量为逗号分隔 ID。
     *
     * @param ids ID 列表字符串
     * @return 空
     */
    @Operation(summary = "批量删除附件")
    @DeleteMapping("/{ids}/delete")
    public Result<Void> deleteAttachments(@Parameter(description = "主键，逗号分隔") @PathVariable("ids") String ids) {
        List<Long> idList = Arrays.stream(ids.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(Long::valueOf)
                .toList();
        originalVoucherAttachmentService.deleteByIds(idList);
        return Result.success();
    }
}
