import request from '@/config/axios'
import type { Dayjs } from 'dayjs';

/** 上游客户 - 生产型企业信息 */
export interface UpstreamProduction {
          id: number; // 企业ID
          enterpriseName?: string; // 企业名称
          assetStrength: string; // 资产实力与抵押物
          productionCapacity: string; // 生产能力与稳定性
          businessRecord: string; // 经营记录
          coreEnterpriseContract: string; // 与核心企业的采购合同
          cropAreaHistory: string; // 种植面积/产量历史数据
          governmentSubsidy: string; // 政府补贴/农业保险
          financialStatus: string; // 财务状况
  }

// 上游客户 - 生产型企业 API
export const UpstreamProductionApi = {
  // 查询上游客户 - 生产型企业分页
  getUpstreamProductionPage: async (params: any) => {
    return await request.get({ url: `/enterprises/upstream-production/page`, params })
  },

  // 查询上游客户 - 生产型企业详情
  getUpstreamProduction: async (id: number) => {
    return await request.get({ url: `/enterprises/upstream-production/get?id=` + id })
  },

  // 新增上游客户 - 生产型企业
  createUpstreamProduction: async (data: UpstreamProduction) => {
    return await request.post({ url: `/enterprises/upstream-production/create`, data })
  },

  // 修改上游客户 - 生产型企业
  updateUpstreamProduction: async (data: UpstreamProduction) => {
    return await request.put({ url: `/enterprises/upstream-production/update`, data })
  },

  // 删除上游客户 - 生产型企业
  deleteUpstreamProduction: async (id: number) => {
    return await request.delete({ url: `/enterprises/upstream-production/delete?id=` + id })
  },

  /** 批量删除上游客户 - 生产型企业 */
  deleteUpstreamProductionList: async (ids: number[]) => {
    return await request.delete({ url: `/enterprises/upstream-production/delete-list?ids=${ids.join(',')}` })
  },

  // 导出上游客户 - 生产型企业 Excel
  exportUpstreamProduction: async (params) => {
    return await request.download({ url: `/enterprises/upstream-production/export-excel`, params })
  },
}