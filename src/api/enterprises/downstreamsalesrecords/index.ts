import request from '@/config/axios'
import type { Dayjs } from 'dayjs';

/** 下游客户 - 销售记录信息 */
export interface DownstreamSalesRecords {
          id: number; // 销售记录ID
          enterpriseId?: number; // 下游客户ID（关联`downstream_trade_enterprises`表）
          saleDate?: string | Dayjs; // 销售日期
          productName?: string; // 产品名称
          quantity?: number; // 销售数量
          salePrice?: number; // 销售价格
          totalSale?: number; // 销售总额
  }

// 下游客户 - 销售记录 API
export const DownstreamSalesRecordsApi = {
  // 查询下游客户 - 销售记录分页
  getDownstreamSalesRecordsPage: async (params: any) => {
    return await request.get({ url: `/enterprises/downstream-sales-records/page`, params })
  },

  // 查询下游客户 - 销售记录详情
  getDownstreamSalesRecords: async (id: number) => {
    return await request.get({ url: `/enterprises/downstream-sales-records/get?id=` + id })
  },

  // 新增下游客户 - 销售记录
  createDownstreamSalesRecords: async (data: DownstreamSalesRecords) => {
    return await request.post({ url: `/enterprises/downstream-sales-records/create`, data })
  },

  // 修改下游客户 - 销售记录
  updateDownstreamSalesRecords: async (data: DownstreamSalesRecords) => {
    return await request.put({ url: `/enterprises/downstream-sales-records/update`, data })
  },

  // 删除下游客户 - 销售记录
  deleteDownstreamSalesRecords: async (id: number) => {
    return await request.delete({ url: `/enterprises/downstream-sales-records/delete?id=` + id })
  },

  /** 批量删除下游客户 - 销售记录 */
  deleteDownstreamSalesRecordsList: async (ids: number[]) => {
    return await request.delete({ url: `/enterprises/downstream-sales-records/delete-list?ids=${ids.join(',')}` })
  },

  // 导出下游客户 - 销售记录 Excel
  exportDownstreamSalesRecords: async (params) => {
    return await request.download({ url: `/enterprises/downstream-sales-records/export-excel`, params })
  },
}