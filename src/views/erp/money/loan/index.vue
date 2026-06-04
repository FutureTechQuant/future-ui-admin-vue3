<!-- src/views/erp/finance/loan/index.vue -->
<template>
  <!-- 顶部提示，可按需保留/删除 -->
  <doc-alert
    title="【融资】用信 & 还款综合管理（当前使用前端假数据）"
    url="https://doc.iocoder.cn/"
  />

  <!-- 搜索栏 -->
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="80px"
    >
      <el-form-item label="用信编号" prop="loanNo">
        <el-input
          v-model="queryParams.loanNo"
          placeholder="请输入用信编号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="企业" prop="enterpriseKeyword">
        <el-input
          v-model="queryParams.enterpriseKeyword"
          placeholder="请输入企业名称/关键字"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="融资产品" prop="productName">
        <el-select
          v-model="queryParams.productName"
          clearable
          filterable
          placeholder="请选择融资产品"
          class="!w-240px"
        >
          <el-option
            v-for="item in productOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="用信日期" prop="loanDateRange">
        <el-date-picker
          v-model="queryParams.loanDateRange"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-290px"
        />
      </el-form-item>

      <el-form-item label="用信状态" prop="status">
        <el-select v-model="queryParams.status" clearable placeholder="请选择状态" class="!w-200px">
          <el-option
            v-for="item in loanStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="仅看逾期" prop="onlyOverdue">
        <el-switch v-model="queryParams.onlyOverdue" />
      </el-form-item>

      <el-form-item>
        <el-button @click="handleQuery"> <Icon icon="ep:search" class="mr-5px" /> 搜索 </el-button>
        <el-button @click="resetQuery"> <Icon icon="ep:refresh" class="mr-5px" /> 重置 </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 + 展开查看还款计划 / 记录 -->
  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :stripe="true"
      :show-overflow-tooltip="true"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="40" label="选择" />

      <!-- 展开行：还款计划 + 还款记录 -->
      <el-table-column type="expand" width="40">
        <template #default="scope">
          <div class="mb-10px font-500">还款计划</div>
          <el-table :data="scope.row.repayPlan" size="small" border class="w-full">
            <el-table-column label="期次" prop="phaseNo" width="80" align="center" />
            <el-table-column
              label="应还日期"
              prop="dueDate"
              width="140"
              align="center"
              :formatter="dateFormatter2"
            />
            <el-table-column
              label="应还本金"
              prop="planPrincipal"
              align="center"
              :formatter="erpPriceTableColumnFormatter"
            />
            <el-table-column
              label="应还利息"
              prop="planInterest"
              align="center"
              :formatter="erpPriceTableColumnFormatter"
            />
            <el-table-column
              label="已还本金"
              prop="repaidPrincipal"
              align="center"
              :formatter="erpPriceTableColumnFormatter"
            />
            <el-table-column
              label="已还利息"
              prop="repaidInterest"
              align="center"
              :formatter="erpPriceTableColumnFormatter"
            />
            <el-table-column label="状态" prop="status" width="90" align="center">
              <template #default="planScope">
                <el-tag size="small" :type="getPlanStatusTagType(planScope.row.status)">
                  {{ getPlanStatusLabel(planScope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>

          <div class="mt-15px mb-10px font-500">还款记录</div>
          <el-table :data="scope.row.repayRecords" size="small" border class="w-full">
            <el-table-column label="还款流水号" prop="repayNo" min-width="160" align="center" />
            <el-table-column
              label="还款日期"
              prop="repayDate"
              width="140"
              align="center"
              :formatter="dateFormatter2"
            />
            <el-table-column label="类型" prop="repaymentType" width="100" align="center" />
            <el-table-column
              label="还款本金"
              prop="principal"
              align="center"
              :formatter="erpPriceTableColumnFormatter"
            />
            <el-table-column
              label="还款利息"
              prop="interest"
              align="center"
              :formatter="erpPriceTableColumnFormatter"
            />
            <el-table-column
              label="费用"
              prop="fee"
              align="center"
              :formatter="erpPriceTableColumnFormatter"
            />
            <el-table-column label="回款账户" prop="accountName" min-width="160" align="center" />
            <el-table-column label="ERP 收款单号" prop="receiptNo" min-width="150" align="center" />
          </el-table>
        </template>
      </el-table-column>

      <el-table-column label="用信编号" prop="loanNo" min-width="160" align="center" />
      <el-table-column label="企业" prop="enterpriseName" min-width="150" align="center" />
      <el-table-column label="企业类型" prop="enterpriseType" width="110" align="center" />
      <el-table-column label="融资产品" prop="productName" min-width="150" align="center" />
      <el-table-column label="底层资产" min-width="180" align="center">
        <template #default="scope">
          {{ getUnderlyingTypeLabel(scope.row.underlyingType) }} /
          {{ scope.row.underlyingNo }}
        </template>
      </el-table-column>
      <el-table-column
        label="用信金额"
        prop="loanAmount"
        align="center"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        label="剩余本金"
        prop="outstandingPrincipal"
        align="center"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column label="年利率" prop="interestRate" width="90" align="center">
        <template #default="scope"> {{ (scope.row.interestRate * 100).toFixed(2) }}% </template>
      </el-table-column>
      <el-table-column
        label="起息日"
        prop="loanDate"
        width="140"
        align="center"
        :formatter="dateFormatter2"
      />
      <el-table-column
        label="到期日"
        prop="dueDate"
        width="140"
        align="center"
        :formatter="dateFormatter2"
      />
      <el-table-column label="风险等级" prop="riskLevel" width="90" align="center">
        <template #default="scope">
          <el-tag :type="getRiskTagType(scope.row.riskLevel)">
            {{ scope.row.riskLevel }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="用信状态" prop="status" width="100" align="center">
        <template #default="scope">
          <el-tag :type="getLoanStatusTagType(scope.row.status)">
            {{ getLoanStatusLabel(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" fixed="right" width="120">
        <template #default="scope">
          <el-button link type="primary" @click="handleShowDetail(scope.row)"> 查看明细 </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { dateFormatter2 } from '@/utils/formatTime'
import { erpPriceTableColumnFormatter } from '@/utils'

/** 用信记录 */
interface LoanRecord {
  id: number
  loanNo: string
  enterpriseName: string
  enterpriseType: string // 上游/核心/下游
  productName: string // 融资产品名称
  creditLineNo: string // 授信编号
  underlyingType: number // 1-应收 2-预付款 3-存货仓单 4-订单
  underlyingNo: string // 底层资产单号，如订单/出库/仓单号
  loanAmount: number
  outstandingPrincipal: number
  interestRate: number // 年化利率（如 0.065）
  loanDate: string
  dueDate: string
  status: number // 10 在贷 20 已结清 30 逾期
  riskLevel: string // A/B/C
  repayPlan: LoanRepayPlan[]
  repayRecords: LoanRepayRecord[]
}

/** 还款计划 */
interface LoanRepayPlan {
  id: number
  phaseNo: string // 第几期
  dueDate: string
  planPrincipal: number
  planInterest: number
  repaidPrincipal: number
  repaidInterest: number
  status: number // 1 未到期 2 部分还款 3 已结清 4 逾期
}

/** 还款记录 */
interface LoanRepayRecord {
  id: number
  repayNo: string
  repayDate: string
  repaymentType: string // 正常/提前/部分等
  principal: number
  interest: number
  fee: number
  accountName: string
  receiptNo?: string
}

/** 查询参数 */
interface LoanQuery {
  pageNo: number
  pageSize: number
  loanNo?: string
  enterpriseKeyword?: string
  productName?: string
  status?: number
  loanDateRange: string[]
  onlyOverdue: boolean
}

/** 组件名称 */
defineOptions({
  name: 'ErpFinanceLoanAndRepay'
})

const message = useMessage() // 消息弹窗

const loading = ref(false)
const list = ref<LoanRecord[]>([])
const total = ref(0)
const allMockLoans = ref<LoanRecord[]>([])

const queryParams = reactive<LoanQuery>({
  pageNo: 1,
  pageSize: 10,
  loanNo: '',
  enterpriseKeyword: '',
  productName: '',
  status: undefined,
  loanDateRange: [],
  onlyOverdue: false
})
const queryFormRef = ref()

const selectionList = ref<LoanRecord[]>([])

const loanStatusOptions = [
  { label: '在贷', value: 10 },
  { label: '已结清', value: 20 },
  { label: '逾期', value: 30 }
]

const underlyingTypeMap: Record<number, string> = {
  1: '应收账款',
  2: '预付款',
  3: '存货仓单',
  4: '订单'
}

/** 根据现有数据动态生成产品选项 */
const productOptions = computed(() =>
  Array.from(new Set(allMockLoans.value.map((item) => item.productName))).map((name) => ({
    label: name,
    value: name
  }))
)

const getLoanStatusLabel = (status: number): string => {
  const hit = loanStatusOptions.find((item) => item.value === status)
  return hit ? hit.label : '-'
}

const getLoanStatusTagType = (status: number) => {
  if (status === 30) return 'danger'
  if (status === 20) return 'success'
  return 'warning' // 在贷
}

const getPlanStatusLabel = (status: number) => {
  switch (status) {
    case 1:
      return '未到期'
    case 2:
      return '部分还款'
    case 3:
      return '已结清'
    case 4:
      return '逾期'
    default:
      return '-'
  }
}

const getPlanStatusTagType = (status: number) => {
  switch (status) {
    case 1:
      return 'info'
    case 2:
      return 'warning'
    case 3:
      return 'success'
    case 4:
      return 'danger'
    default:
      return ''
  }
}

const getRiskTagType = (level: string) => {
  if (level === 'A') return 'success'
  if (level === 'B') return 'warning'
  return 'danger'
}

const getUnderlyingTypeLabel = (type: number) => underlyingTypeMap[type] || '-'

/** 查询列表（当前用前端本地筛选） */
const getList = async () => {
  loading.value = true
  try {
    const source = allMockLoans.value || []
    const filtered = source.filter((item) => {
      if (queryParams.loanNo && !item.loanNo.includes(queryParams.loanNo)) {
        return false
      }
      if (
        queryParams.enterpriseKeyword &&
        !item.enterpriseName.includes(queryParams.enterpriseKeyword)
      ) {
        return false
      }
      if (queryParams.productName && item.productName !== queryParams.productName) {
        return false
      }
      if (typeof queryParams.status === 'number' && item.status !== queryParams.status) {
        return false
      }
      if (queryParams.onlyOverdue && item.status !== 30) {
        return false
      }
      if (Array.isArray(queryParams.loanDateRange) && queryParams.loanDateRange.length === 2) {
        const [start, end] = queryParams.loanDateRange
        if (start && end) {
          const loanTime = new Date(item.loanDate).getTime()
          const startTime = new Date(start).getTime()
          const endTime = new Date(end).getTime()
          if (loanTime < startTime || loanTime > endTime) {
            return false
          }
        }
      }
      return true
    })

    total.value = filtered.length
    const startIndex = (queryParams.pageNo - 1) * queryParams.pageSize
    const endIndex = startIndex + queryParams.pageSize
    list.value = filtered.slice(startIndex, endIndex)
  } finally {
    loading.value = false
  }
}

/** 搜索 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置 */
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  queryParams.loanDateRange = []
  queryParams.onlyOverdue = false
  handleQuery()
}

/** 选中行 */
const handleSelectionChange = (rows: LoanRecord[]) => {
  selectionList.value = rows
}

/** 查看明细（当前仅提示，后续可改为弹窗） */
const handleShowDetail = (row: LoanRecord) => {
  message.info(`当前展示的是静态假数据，用信编号：${row.loanNo}`)
}

/** 构造一些假数据，方便前端开发 */
const initMockData = () => {
  allMockLoans.value = [
    {
      id: 1,
      loanNo: 'L2025010001',
      enterpriseName: '华北麦业有限公司',
      enterpriseType: '核心企业',
      productName: '应收账款融资',
      creditLineNo: 'CR20240001',
      underlyingType: 1,
      underlyingNo: 'SO20241215001',
      loanAmount: 5000000,
      outstandingPrincipal: 3200000,
      interestRate: 0.065,
      loanDate: '2025-01-10 10:00:00',
      dueDate: '2025-04-10 10:00:00',
      status: 10,
      riskLevel: 'A',
      repayPlan: [
        {
          id: 11,
          phaseNo: '第1期',
          dueDate: '2025-02-10 00:00:00',
          planPrincipal: 1500000,
          planInterest: 80000,
          repaidPrincipal: 1000000,
          repaidInterest: 50000,
          status: 2
        },
        {
          id: 12,
          phaseNo: '第2期',
          dueDate: '2025-03-10 00:00:00',
          planPrincipal: 1500000,
          planInterest: 65000,
          repaidPrincipal: 0,
          repaidInterest: 0,
          status: 1
        },
        {
          id: 13,
          phaseNo: '第3期',
          dueDate: '2025-04-10 00:00:00',
          planPrincipal: 2000000,
          planInterest: 70000,
          repaidPrincipal: 0,
          repaidInterest: 0,
          status: 1
        }
      ],
      repayRecords: [
        {
          id: 101,
          repayNo: 'RP2025021001',
          repayDate: '2025-02-10 15:30:00',
          repaymentType: '部分还款',
          principal: 1000000,
          interest: 50000,
          fee: 2000,
          accountName: '监管回款账户（招行）',
          receiptNo: 'RC20250210001'
        }
      ]
    },
    {
      id: 2,
      loanNo: 'L2025010002',
      enterpriseName: '鲁西粮贸有限公司',
      enterpriseType: '上游贸易',
      productName: '仓单质押融资',
      creditLineNo: 'CR20240002',
      underlyingType: 3,
      underlyingNo: 'WRC20241230009',
      loanAmount: 3000000,
      outstandingPrincipal: 0,
      interestRate: 0.07,
      loanDate: '2024-11-20 09:00:00',
      dueDate: '2025-02-20 09:00:00',
      status: 20,
      riskLevel: 'A',
      repayPlan: [
        {
          id: 21,
          phaseNo: '一次性',
          dueDate: '2025-02-20 00:00:00',
          planPrincipal: 3000000,
          planInterest: 160000,
          repaidPrincipal: 3000000,
          repaidInterest: 160000,
          status: 3
        }
      ],
      repayRecords: [
        {
          id: 201,
          repayNo: 'RP2025022001',
          repayDate: '2025-02-20 10:15:00',
          repaymentType: '正常到期',
          principal: 3000000,
          interest: 160000,
          fee: 0,
          accountName: '企业结算账户（工行）',
          receiptNo: 'RC20250220001'
        }
      ]
    },
    {
      id: 3,
      loanNo: 'L2024100003',
      enterpriseName: '华东终端经销商A',
      enterpriseType: '下游经销商',
      productName: '订单融资',
      creditLineNo: 'CR20230008',
      underlyingType: 4,
      underlyingNo: 'SO20240901008',
      loanAmount: 2000000,
      outstandingPrincipal: 800000,
      interestRate: 0.082,
      loanDate: '2024-10-05 11:00:00',
      dueDate: '2025-01-05 11:00:00',
      status: 30,
      riskLevel: 'B',
      repayPlan: [
        {
          id: 31,
          phaseNo: '第1期',
          dueDate: '2024-11-05 00:00:00',
          planPrincipal: 800000,
          planInterest: 55000,
          repaidPrincipal: 800000,
          repaidInterest: 55000,
          status: 3
        },
        {
          id: 32,
          phaseNo: '第2期',
          dueDate: '2024-12-05 00:00:00',
          planPrincipal: 600000,
          planInterest: 48000,
          repaidPrincipal: 400000,
          repaidInterest: 32000,
          status: 2
        },
        {
          id: 33,
          phaseNo: '第3期',
          dueDate: '2025-01-05 00:00:00',
          planPrincipal: 600000,
          planInterest: 45000,
          repaidPrincipal: 0,
          repaidInterest: 0,
          status: 4
        }
      ],
      repayRecords: [
        {
          id: 301,
          repayNo: 'RP20241105001',
          repayDate: '2024-11-05 16:20:00',
          repaymentType: '正常到期',
          principal: 800000,
          interest: 55000,
          fee: 0,
          accountName: '经销商回款监管账户',
          receiptNo: 'RC20241105001'
        },
        {
          id: 302,
          repayNo: 'RP20241208001',
          repayDate: '2024-12-08 14:00:00',
          repaymentType: '部分还款',
          principal: 400000,
          interest: 32000,
          fee: 1000,
          accountName: '经销商回款监管账户',
          receiptNo: 'RC20241208001'
        }
      ]
    },
    {
      id: 4,
      loanNo: 'L2025010004',
      enterpriseName: '西北农场联合体',
      enterpriseType: '上游生产',
      productName: '预付款融资',
      creditLineNo: 'CR20240009',
      underlyingType: 2,
      underlyingNo: 'PO20250105001',
      loanAmount: 1500000,
      outstandingPrincipal: 1500000,
      interestRate: 0.06,
      loanDate: '2025-01-05 09:30:00',
      dueDate: '2025-06-05 09:30:00',
      status: 10,
      riskLevel: 'B',
      repayPlan: [
        {
          id: 41,
          phaseNo: '第1期',
          dueDate: '2025-03-05 00:00:00',
          planPrincipal: 700000,
          planInterest: 40000,
          repaidPrincipal: 0,
          repaidInterest: 0,
          status: 1
        },
        {
          id: 42,
          phaseNo: '第2期',
          dueDate: '2025-06-05 00:00:00',
          planPrincipal: 800000,
          planInterest: 45000,
          repaidPrincipal: 0,
          repaidInterest: 0,
          status: 1
        }
      ],
      repayRecords: []
    }
  ]
}

/** 初始化 */
onMounted(() => {
  initMockData()
  getList()
})
</script>
