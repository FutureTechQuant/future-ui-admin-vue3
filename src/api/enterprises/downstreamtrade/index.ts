import request from '@/config/axios'
import type { Dayjs } from 'dayjs';

/** 下游客户 - 生产型企业信息 */
export interface DownstreamTrade {
          id: number; // 企业ID
          enterpriseName?: string; // 企业名称
          salesAbility: string; // 销售能力与市场网络
          transactionHistory: string; // 与核心企业的交易紧密度
          inventoryManagement: string; // 存货与回款管理
          distributionAgreement: string; // 分销/经销协议
          salesData: string; // 历史销售数据
  }

// 下游客户 - 生产型企业 API
export const DownstreamTradeApi = {
  // 查询下游客户 - 生产型企业分页
  getDownstreamTradePage: async (params: any) => {
    return await request.get({ url: `/enterprises/downstream-trade/page`, params })
  },

  // 查询下游客户 - 生产型企业详情
  getDownstreamTrade: async (id: number) => {
    return await request.get({ url: `/enterprises/downstream-trade/get?id=` + id })
  },

  // 新增下游客户 - 生产型企业
  createDownstreamTrade: async (data: DownstreamTrade) => {
    return await request.post({ url: `/enterprises/downstream-trade/create`, data })
  },

  // 修改下游客户 - 生产型企业
  updateDownstreamTrade: async (data: DownstreamTrade) => {
    return await request.put({ url: `/enterprises/downstream-trade/update`, data })
  },

  // 删除下游客户 - 生产型企业
  deleteDownstreamTrade: async (id: number) => {
    return await request.delete({ url: `/enterprises/downstream-trade/delete?id=` + id })
  },

  /** 批量删除下游客户 - 生产型企业 */
  deleteDownstreamTradeList: async (ids: number[]) => {
    return await request.delete({ url: `/enterprises/downstream-trade/delete-list?ids=${ids.join(',')}` })
  },

  // 导出下游客户 - 生产型企业 Excel
  exportDownstreamTrade: async (params) => {
    return await request.download({ url: `/enterprises/downstream-trade/export-excel`, params })
  },
}