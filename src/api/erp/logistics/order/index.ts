import request from '@/config/axios'

/** 物流单 VO（先放一批常用字段，后面你可以按表结构再补） */
export interface LogisticsOrderVO {
  id?: number
  no?: string // 物流单号
  bizType?: number // 业务类型：采购/销售/调拨...
  bizNo?: string // 关联业务单号（采购入库/销售出库等）
  carrierName?: string // 承运商
  transportMode?: number // 运输方式：公路/水运/铁路...
  vehicleNo?: string // 车牌号/柜号
  shipName?: string // 船名（走水运时）
  fromAddress?: string // 发货地
  toAddress?: string // 收货地
  planDepartTime?: string
  planArriveTime?: string
  actualDepartTime?: string
  actualArriveTime?: string
  totalCount?: number
  totalWeight?: number
  freightPrice?: number
  status?: number // 状态：草稿/在途/已到货/作废
  remark?: string
  createTime?: string
}

export type LogisticsOrderPageReqVO = {
  pageNo: number
  pageSize: number
  no?: string
  bizNo?: string
  carrierName?: string
  transportMode?: number
  status?: number
  beginDepartTime?: string
  endDepartTime?: string
}

export const LogisticsOrderApi = {
  // 分页
  getLogisticsOrderPage(params: LogisticsOrderPageReqVO) {
    return request.get({ url: '/erp/logistics/order/page', params })
  },
  // 明细
  getLogisticsOrder(id: number) {
    return request.get({ url: '/erp/logistics/order/get?id=' + id })
  },
  // 新增
  createLogisticsOrder(data: LogisticsOrderVO) {
    return request.post({ url: '/erp/logistics/order/create', data })
  },
  // 修改
  updateLogisticsOrder(data: LogisticsOrderVO) {
    return request.put({ url: '/erp/logistics/order/update', data })
  },
  // 删除
  deleteLogisticsOrder(id: number) {
    return request.delete({ url: '/erp/logistics/order/delete?id=' + id })
  },
  // 导出
  exportLogisticsOrder(params: LogisticsOrderPageReqVO) {
    return request.get({
      url: '/erp/logistics/order/export-excel',
      params,
      responseType: 'blob'
    })
  }
}
