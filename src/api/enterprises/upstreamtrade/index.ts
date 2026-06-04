import request from '@/config/axios'
import type { Dayjs } from 'dayjs';

/** 上游客户 - 贸易型企业信息 */
export interface UpstreamTrade {
          id: number; // 企业ID
          enterpriseName?: string; // 企业名称
          tradeBackground: string; // 贸易背景与合同真实性
          logisticsManagement: string; // 货权与物流管控
          financialStatus: string; // 财务状况
          coreEnterpriseAnnualTradeVolume: number; // 与核心企业的年交易额
          channelStability: string; // 渠道稳定性
          enterpriseCreditRating: string; // 企业信用评级
  }

// 上游客户 - 贸易型企业 API
export const UpstreamTradeApi = {
  // 查询上游客户 - 贸易型企业分页
  getUpstreamTradePage: async (params: any) => {
    return await request.get({ url: `/enterprises/upstream-trade/page`, params })
  },

  // 查询上游客户 - 贸易型企业详情
  getUpstreamTrade: async (id: number) => {
    return await request.get({ url: `/enterprises/upstream-trade/get?id=` + id })
  },

  // 新增上游客户 - 贸易型企业
  createUpstreamTrade: async (data: UpstreamTrade) => {
    return await request.post({ url: `/enterprises/upstream-trade/create`, data })
  },

  // 修改上游客户 - 贸易型企业
  updateUpstreamTrade: async (data: UpstreamTrade) => {
    return await request.put({ url: `/enterprises/upstream-trade/update`, data })
  },

  // 删除上游客户 - 贸易型企业
  deleteUpstreamTrade: async (id: number) => {
    return await request.delete({ url: `/enterprises/upstream-trade/delete?id=` + id })
  },

  /** 批量删除上游客户 - 贸易型企业 */
  deleteUpstreamTradeList: async (ids: number[]) => {
    return await request.delete({ url: `/enterprises/upstream-trade/delete-list?ids=${ids.join(',')}` })
  },

  // 导出上游客户 - 贸易型企业 Excel
  exportUpstreamTrade: async (params) => {
    return await request.download({ url: `/enterprises/upstream-trade/export-excel`, params })
  },
}