//数据表格配置
export default {
  successCode: 200, //请求完成代码
  rowNum: 6, //一行显示条数
  gutter: 16, //列间距
  pageSize: 30, //表格每一页条数
  pageSizes: [15, 20, 30, 40, 50], //表格可设置的一页条数
  paginationLayout: "total, sizes, prev, pager, next, jumper", //表格分页布局，可设置"total, sizes, prev, pager, next, jumper"
  parseData: function (res) {
    //数据分析
    return {
      data: res, // 无分页的数据字段结构
      rows: res.list, // 分页的数据字段结构
      total: res.total // 分析总数字段结构
    }
  },
  request: {
    //请求规定字段
    page: "pageNum", //规定当前分页字段
    pageSize: "pageSize" //规定一页条数字段
  }
}
