<template>
  <!-- 查询条件 -->
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :model="queryParams"
      :inline="true"
      label-width="90px"
      class="-mb-15px"
    >
      <el-form-item label="对账单号" prop="statementNo">
        <el-input
          v-model="queryParams.statementNo"
          placeholder="请输入对账单号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-220px"
        />
      </el-form-item>

      <el-form-item label="客户名称" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          placeholder="请输入客户名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-220px"
        />
      </el-form-item>

      <el-form-item label="客户类型" prop="customerType">
        <el-select
          v-model="queryParams.customerType"
          placeholder="请选择客户类型"
          clearable
          class="!w-220px"
        >
          <el-option label="上游生产型企业" value="上游生产型企业" />
          <el-option label="上游贸易型企业" value="上游贸易型企业" />
          <el-option label="下游贸易型企业" value="下游贸易型企业" />
        </el-select>
      </el-form-item>

      <el-form-item label="核心企业" prop="coreEnterpriseName">
        <el-input
          v-model="queryParams.coreEnterpriseName"
          placeholder="请输入核心企业名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-220px"
        />
      </el-form-item>

      <el-form-item label="对账周期" prop="periodRange">
        <el-date-picker
          v-model="queryParams.periodRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          class="!w-260px"
        />
      </el-form-item>

      <el-form-item label="结算方式" prop="settlementMethod">
        <el-select
          v-model="queryParams.settlementMethod"
          placeholder="请选择结算方式"
          clearable
          class="!w-220px"
        >
          <el-option label="银行转账" value="银行转账" />
          <el-option label="承兑汇票" value="承兑汇票" />
          <el-option label="银行转账+承兑汇票" value="银行转账+承兑汇票" />
          <el-option label="现金" value="现金" />
          <el-option label="线上支付" value="线上支付" />
          <el-option label="其它" value="其它" />
        </el-select>
      </el-form-item>

      <el-form-item label="对账状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择对账状态"
          clearable
          class="!w-220px"
        >
          <el-option label="待对账" value="待对账" />
          <el-option label="对账中" value="对账中" />
          <el-option label="已对账" value="已对账" />
          <el-option label="有差异" value="有差异" />
          <el-option label="已关闭" value="已关闭" />
        </el-select>
      </el-form-item>

      <el-form-item label="是否融资" prop="involveFinancing">
        <el-select
          v-model="queryParams.involveFinancing"
          placeholder="是否涉及融资"
          clearable
          class="!w-160px"
        >
          <el-option label="是" value="yes" />
          <el-option label="否" value="no" />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" />
          搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" />
          重置
        </el-button>
        <!-- 预留新增按钮，后端就绪后开启 -->
        <!--
        <el-button
          type="primary"
          plain
          @click="handleCreate"
          v-hasPermi="['credit:settle-reconciliation:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" />
          新增
        </el-button>
        -->
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" border style="width: 100%">
      <el-table-column
        label="对账单号"
        prop="statementNo"
        min-width="150"
        fixed="left"
        show-overflow-tooltip
      />
      <el-table-column label="客户名称" prop="customerName" min-width="180" show-overflow-tooltip />
      <el-table-column label="客户类型" prop="customerType" width="140" />
      <el-table-column
        label="核心企业"
        prop="coreEnterpriseName"
        min-width="200"
        show-overflow-tooltip
      />
      <el-table-column label="对账周期" min-width="190">
        <template #default="scope">
          {{ scope.row.periodStart }} 至 {{ scope.row.periodEnd }}
        </template>
      </el-table-column>
      <el-table-column label="结算方式" prop="settlementMethod" width="150" />
      <el-table-column label="应收金额(万元)" prop="receivableAmount" width="140" align="right" />
      <el-table-column label="已收金额(万元)" prop="receivedAmount" width="140" align="right" />
      <el-table-column label="差异金额(万元)" prop="diffAmount" width="140" align="right">
        <template #default="scope">
          <span :style="{ color: scope.row.diffAmount !== 0 ? '#f56c6c' : '' }">
            {{ scope.row.diffAmount.toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="对账状态" prop="status" width="110" align="center">
        <template #default="scope">
          <el-tag :type="statusTagType(scope.row.status)" size="small">
            {{ scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="是否融资" width="90" align="center">
        <template #default="scope">
          <el-tag :type="scope.row.involveFinancing ? 'success' : 'info'" size="small">
            {{ scope.row.involveFinancing ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="融资产品"
        prop="financingProduct"
        min-width="150"
        show-overflow-tooltip
      />
      <el-table-column label="最近对账日期" prop="lastReconcileDate" width="130" align="center" />
      <el-table-column label="备注" prop="remark" min-width="220" show-overflow-tooltip />

      <!-- 操作列预留，后端完成后可加详情 / 编辑 / 导出对账单等 -->
      <!--
      <el-table-column
        label="操作"
        width="180"
        align="center"
        fixed="right"
      >
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleDetail(scope.row)"
            v-hasPermi="['credit:settle-reconciliation:query']"
          >
            详情
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleEdit(scope.row)"
            v-hasPermi="['credit:settle-reconciliation:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['credit:settle-reconciliation:delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
      -->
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

<script lang="ts" setup>
defineOptions({
  name: 'SettleReconciliationManage'
})

/** 结算对账管理 VO：后续接口 VO 可以参照这个结构 */
interface SettleReconciliationItem {
  id: number
  statementNo: string
  customerName: string
  customerType: string
  coreEnterpriseName: string
  settlementMethod: string
  periodStart: string // YYYY-MM-DD
  periodEnd: string // YYYY-MM-DD
  billingCurrency: string
  receivableAmount: number // 单位：万元
  receivedAmount: number // 单位：万元
  diffAmount: number // 单位：万元
  status: string
  involveFinancing: boolean
  financingProduct?: string
  lastReconcileDate: string
  remark?: string
}

/** mock 数据：结合结算记录、回款及时性、是否涉及融资等要素 */
const allData = ref<SettleReconciliationItem[]>([
  {
    id: 1,
    statementNo: 'JS202510-0001',
    customerName: 'XX 粮油经销有限公司',
    customerType: '下游贸易型企业',
    coreEnterpriseName: '某某粮油集团股份有限公司',
    settlementMethod: '银行转账+承兑汇票',
    periodStart: '2025-10-01',
    periodEnd: '2025-10-31',
    billingCurrency: 'CNY',
    receivableAmount: 120.5,
    receivedAmount: 118.0,
    diffAmount: 2.5,
    status: '对账中',
    involveFinancing: true,
    financingProduct: '应收账款融资',
    lastReconcileDate: '2025-11-05',
    remark: '对接核心企业销货数据，对两笔退货金额存在差异'
  },
  {
    id: 2,
    statementNo: 'JS202509-0003',
    customerName: '某某种植合作社',
    customerType: '上游生产型企业',
    coreEnterpriseName: '某某粮油集团股份有限公司',
    settlementMethod: '银行转账',
    periodStart: '2025-09-01',
    periodEnd: '2025-09-30',
    billingCurrency: 'CNY',
    receivableAmount: 300.0,
    receivedAmount: 300.0,
    diffAmount: 0,
    status: '已对账',
    involveFinancing: true,
    financingProduct: '订单融资',
    lastReconcileDate: '2025-10-08',
    remark: '按合同约定 30 天账期，回款及时，可作为授信参考'
  },
  {
    id: 3,
    statementNo: 'JS202510-0005',
    customerName: 'XX 粮贸进出口有限公司',
    customerType: '上游贸易型企业',
    coreEnterpriseName: '某某粮油集团股份有限公司',
    settlementMethod: '承兑汇票',
    periodStart: '2025-10-01',
    periodEnd: '2025-10-31',
    billingCurrency: 'CNY',
    receivableAmount: 800.0,
    receivedAmount: 780.0,
    diffAmount: 20.0,
    status: '有差异',
    involveFinancing: true,
    financingProduct: '存货质押融资',
    lastReconcileDate: '2025-11-10',
    remark: '汇票金额与仓单质押数量不匹配，需进一步核实货权'
  },
  {
    id: 4,
    statementNo: 'JS202508-0002',
    customerName: 'XX 农产品批发市场商户',
    customerType: '下游贸易型企业',
    coreEnterpriseName: '某某粮油集团股份有限公司',
    settlementMethod: '线上支付',
    periodStart: '2025-08-01',
    periodEnd: '2025-08-31',
    billingCurrency: 'CNY',
    receivableAmount: 90.0,
    receivedAmount: 90.0,
    diffAmount: 0,
    status: '已对账',
    involveFinancing: false,
    financingProduct: '',
    lastReconcileDate: '2025-09-05',
    remark: '通过回款账户闭环完成，现金流表现良好'
  },
  {
    id: 5,
    statementNo: 'JS202511-0001',
    customerName: 'XX 农场',
    customerType: '上游生产型企业',
    coreEnterpriseName: '某某粮油集团股份有限公司',
    settlementMethod: '银行转账',
    periodStart: '2025-11-01',
    periodEnd: '2025-11-15',
    billingCurrency: 'CNY',
    receivableAmount: 150.0,
    receivedAmount: 0,
    diffAmount: 150.0,
    status: '待对账',
    involveFinancing: true,
    financingProduct: '预付款融资',
    lastReconcileDate: '',
    remark: '处于收获期，等待核心企业确认入库数量后对账'
  },
  {
    id: 6,
    statementNo: 'JS202509-0006',
    customerName: 'XX 区域经销商',
    customerType: '下游贸易型企业',
    coreEnterpriseName: '某某粮油集团股份有限公司',
    settlementMethod: '银行转账',
    periodStart: '2025-09-01',
    periodEnd: '2025-09-30',
    billingCurrency: 'CNY',
    receivableAmount: 200.0,
    receivedAmount: 180.0,
    diffAmount: 20.0,
    status: '已关闭',
    involveFinancing: false,
    financingProduct: '',
    lastReconcileDate: '2025-10-20',
    remark: '逾期部分已通过法律途径处理，备注保留风控信息'
  },
  {
    id: 7,
    statementNo: 'JS202510-0008',
    customerName: 'XX 粮食仓储有限公司',
    customerType: '上游贸易型企业',
    coreEnterpriseName: '某某粮油集团股份有限公司',
    settlementMethod: '银行转账',
    periodStart: '2025-10-10',
    periodEnd: '2025-10-25',
    billingCurrency: 'CNY',
    receivableAmount: 500.0,
    receivedAmount: 480.0,
    diffAmount: 20.0,
    status: '对账中',
    involveFinancing: true,
    financingProduct: '应收账款池融资',
    lastReconcileDate: '2025-11-12',
    remark: '池内部分应收账款账期延长，对授信额度有一定影响'
  },
  {
    id: 8,
    statementNo: 'JS202508-0009',
    customerName: 'XX 食品加工企业',
    customerType: '下游贸易型企业',
    coreEnterpriseName: '某某粮油集团股份有限公司',
    settlementMethod: '承兑汇票',
    periodStart: '2025-08-01',
    periodEnd: '2025-08-31',
    billingCurrency: 'CNY',
    receivableAmount: 650.0,
    receivedAmount: 650.0,
    diffAmount: 0,
    status: '已对账',
    involveFinancing: true,
    financingProduct: '应收账款融资',
    lastReconcileDate: '2025-09-10',
    remark: '对账稳定、回款及时，可作为授信正向样本'
  }
])

const loading = ref(false)
const total = ref(0)
const list = ref<SettleReconciliationItem[]>([])

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  statementNo: '',
  customerName: '',
  customerType: '',
  coreEnterpriseName: '',
  periodRange: [] as string[],
  settlementMethod: '',
  status: '',
  involveFinancing: '' // 'yes' | 'no' | ''
})

const queryFormRef = ref()

/** 根据状态返回 Tag 类型，仅用于 UI 展示 */
const statusTagType = (status: string): 'info' | 'success' | 'warning' | 'danger' => {
  switch (status) {
    case '待对账':
      return 'info'
    case '对账中':
      return 'warning'
    case '已对账':
      return 'success'
    case '有差异':
      return 'danger'
    case '已关闭':
      return 'info'
    default:
      return 'info'
  }
}

/** 本地过滤：后续对接后端分页接口时替换为接口调用 */
const filterData = (): SettleReconciliationItem[] => {
  let data = allData.value

  if (queryParams.statementNo) {
    const keyword = queryParams.statementNo.trim()
    data = data.filter((item) => item.statementNo.includes(keyword))
  }

  if (queryParams.customerName) {
    const keyword = queryParams.customerName.trim()
    data = data.filter((item) => item.customerName.includes(keyword))
  }

  if (queryParams.customerType) {
    data = data.filter((item) => item.customerType === queryParams.customerType)
  }

  if (queryParams.coreEnterpriseName) {
    const keyword = queryParams.coreEnterpriseName.trim()
    data = data.filter((item) => item.coreEnterpriseName.includes(keyword))
  }

  if (queryParams.settlementMethod) {
    data = data.filter((item) => item.settlementMethod === queryParams.settlementMethod)
  }

  if (queryParams.status) {
    data = data.filter((item) => item.status === queryParams.status)
  }

  if (queryParams.involveFinancing) {
    const flag = queryParams.involveFinancing === 'yes'
    data = data.filter((item) => item.involveFinancing === flag)
  }

  if (queryParams.periodRange && queryParams.periodRange.length === 2) {
    const [start, end] = queryParams.periodRange
    data = data.filter((item) => {
      // 记录周期与查询区间有交集即可
      return item.periodEnd >= start && item.periodStart <= end
    })
  }

  return data
}

/** 获取列表：当前为前端 mock + 本地分页 */
const getList = () => {
  loading.value = true
  try {
    const data = filterData()
    total.value = data.length
    const start = (queryParams.pageNo - 1) * queryParams.pageSize
    const end = start + queryParams.pageSize
    list.value = data.slice(start, end)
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
  if (queryFormRef.value) {
    queryFormRef.value.resetFields()
  } else {
    queryParams.statementNo = ''
    queryParams.customerName = ''
    queryParams.customerType = ''
    queryParams.coreEnterpriseName = ''
    queryParams.periodRange = []
    queryParams.settlementMethod = ''
    queryParams.status = ''
    queryParams.involveFinancing = ''
  }
  handleQuery()
}

/** 占位：与后端对接后再实现 */
// const handleCreate = () => {}
// const handleDetail = (row: SettleReconciliationItem) => {}
// const handleEdit = (row: SettleReconciliationItem) => {}
// const handleDelete = (id: number) => {}

onMounted(() => {
  getList()
})
</script>
