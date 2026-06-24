package cn.zhyinfo.controller;

import cn.zhyinfo.model.form.OriginalVoucherCategoryForm;
import cn.zhyinfo.model.vo.OriginalVoucherCategoryVO;
import cn.zhyinfo.service.OriginalVoucherCategoryService;
import cn.zhyinfo.common.result.Result;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 原始凭证分类接口。
 */
@Tag(name = "原始凭证分类")
@RestController
@RequestMapping("/api/v1/originalVoucherCategory")
@RequiredArgsConstructor
public class OriginalVoucherCategoryController {

    private final OriginalVoucherCategoryService originalVoucherCategoryService;

    /**
     * 分类列表（按排序号升序）。
     *
     * @return 分类集合
     */
    @Operation(summary = "分类列表")
    @GetMapping("/list")
    public Result<List<OriginalVoucherCategoryVO>> listCategories() {
        return Result.success(originalVoucherCategoryService.listAllOrdered());
    }

    /**
     * 新增分类。
     *
     * @param form 表单
     * @return 新建 ID
     */
    @Operation(summary = "新增分类")
    @PostMapping("/add")
    public Result<Long> addCategory(@Valid @RequestBody OriginalVoucherCategoryForm form) {
        return Result.success(originalVoucherCategoryService.addCategory(form));
    }
}
