//数据表格配置

import { storageSession } from "@pureadmin/utils"

export default {
  successCode: 200, //请求完成代码
  pageSize: 15, //表格每一页条数
  pageSizes: [15, 20, 30, 40, 50], //表格可设置的一页条数
  paginationLayout: "total, sizes, prev, pager, next, jumper", //表格分页布局，可设置"total, sizes, prev, pager, next, jumper"
  parseData: function (res) {
    let rows = []
    let headList = null
    const list = res?.list ?? res?.records ?? []
    if (list.length > 0 && list[0].dataList) {
      rows = list[0].dataList
      headList = list[0].dynamicHead.headList
    } else if (Array.isArray(list)) {
      rows = list
    }
    return {
      data: res,
      rows,
      total: res?.total ?? 0,
      headList
    }
  },
  request: {
    //请求规定字段
    page: "pageNum", //规定当前分页字段
    pageSize: "pageSize" //规定一页条数字段
    // prop: "prop", //规定排序字段名字段
    // order: "order" //规定排序规格字段
  },
  /**
   * 自定义列保存处理
   * @tableName scTable组件的props->tableName
   * @column 用户配置好的列
   */
  columnSettingSave: function (tableName, column) {
    return new Promise(resolve => {
      setTimeout(() => {
        //这里为了演示使用了session和setTimeout演示，开发时应用数据请求
        storageSession().setItem(tableName, column)
        resolve(true)
      }, 1000)
    })
  },
  /**
   * 获取自定义列
   * @tableName scTable组件的props->tableName
   * @column 组件接受到的props->column
   */
  columnSettingGet: function (tableName, column) {
    return new Promise(resolve => {
      //这里为了演示使用了session和setTimeout演示，开发时应用数据请求
      const userColumn = storageSession().getItem(tableName)
      if (userColumn) {
        resolve(userColumn)
      } else {
        resolve(column)
      }
    })
  },
  /**
   * 重置自定义列
   * @tableName scTable组件的props->tableName
   * @column 组件接受到的props->column
   */
  columnSettingReset: function (tableName, column) {
    return new Promise(resolve => {
      //这里为了演示使用了session和setTimeout演示，开发时应用数据请求
      setTimeout(() => {
        storageSession().removeItem(tableName)
        resolve(column)
      }, 1000)
    })
  }
}
