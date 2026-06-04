import request from '@/config/axios'

export interface BillOfLadingVO {
  id?: number
  blNo?: string // 提单号
  logisticsNo?: string // 对应物流单号
  carrierName?: string // 承运人
  vesselName?: string // 船名
  voyageNo?: string // 航次
  portOfLoading?: string // 装货港
  portOfDischarge?: string // 卸货港
  eta?: string // 预计到港时间
  issueDate?: string // 签发日期
  totalCount?: number
  totalWeight?: number
  status?: number // 状态：草稿/已签发/已完成...
  remark?: string
  createTime?: string
}

export type BillOfLadingPageReqVO = {
  pageNo: number
  pageSize: number
  blNo?: string
  logisticsNo?: string
  carrierName?: string
  portOfDischarge?: string
  status?: number
  beginIssueDate?: string
  endIssueDate?: string
}

export const BillOfLadingApi = {
  getBillOfLadingPage(params: BillOfLadingPageReqVO) {
    return request.get({ url: '/erp/logistics/bill/page', params })
  },
  getBillOfLading(id: number) {
    return request.get({ url: '/erp/logistics/bill/get?id=' + id })
  },
  createBillOfLading(data: BillOfLadingVO) {
    return request.post({ url: '/erp/logistics/bill/create', data })
  },
  updateBillOfLading(data: BillOfLadingVO) {
    return request.put({ url: '/erp/logistics/bill/update', data })
  },
  deleteBillOfLading(id: number) {
    return request.delete({ url: '/erp/logistics/bill/delete?id=' + id })
  },
  exportBillOfLading(params: BillOfLadingPageReqVO) {
    return request.get({
      url: '/erp/logistics/bill/export-excel',
      params,
      responseType: 'blob'
    })
  }
}
