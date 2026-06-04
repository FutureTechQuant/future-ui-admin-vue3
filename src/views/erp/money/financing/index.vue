<!-- src/views/credit/finance-product/index.vue -->
<template>
  <!-- 搜索区 -->
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="90px"
    >
      <el-form-item label="产品名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入融资产品名称"
          clearable
          class="!w-240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>

      <el-form-item label="客户定位" prop="customerType">
        <el-select
          v-model="queryParams.customerType"
          placeholder="请选择客户定位"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="item in customerTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="融资模式" prop="financingMode">
        <el-select
          v-model="queryParams.financingMode"
          placeholder="请选择融资模式"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="item in financingModeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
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
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表区 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" @selection-change="handleRowCheckboxChange">
      <el-table-column type="selection" width="55" />
      <el-table-column label="产品编号" align="center" prop="id" width="90" />
      <el-table-column
        label="融资产品名称"
        align="center"
        prop="name"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column label="客户定位" align="center" prop="customerType" min-width="150" />
      <el-table-column label="融资模式" align="center" prop="financingMode" min-width="160" />
      <el-table-column label="最高授信比例" align="center" width="130">
        <template #default="{ row }"> {{ (row.maxLtv * 100).toFixed(0) }}% </template>
      </el-table-column>
      <el-table-column label="最长期限" align="center" width="110">
        <template #default="{ row }"> {{ row.maxTermDays }} 天 </template>
      </el-table-column>
      <el-table-column
        label="还款方式"
        align="center"
        prop="repayMethod"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        label="核心授信依据"
        align="center"
        prop="coreCreditBasis"
        min-width="260"
        show-overflow-tooltip
      />
      <el-table-column
        label="关键风控要点"
        align="center"
        prop="riskControlKey"
        min-width="260"
        show-overflow-tooltip
      />
      <el-table-column label="状态" align="center" width="90">
        <template #default="{ row }">
          <el-tag v-if="row.status === '启用'" type="success">启用</el-tag>
          <el-tag v-else type="info">停用</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="180" />
      <el-table-column label="操作" align="center" width="120">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleView(row)"> 详情 </el-button>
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

  <!-- 详情弹窗 -->
  <el-dialog v-model="detailVisible" title="融资产品详情" width="720px">
    <el-descriptions v-if="currentRow" :column="2" border size="small">
      <el-descriptions-item label="产品编号">
        {{ currentRow.id }}
      </el-descriptions-item>
      <el-descriptions-item label="产品名称">
        {{ currentRow.name }}
      </el-descriptions-item>
      <el-descriptions-item label="客户定位">
        {{ currentRow.customerType }}
      </el-descriptions-item>
      <el-descriptions-item label="融资模式">
        {{ currentRow.financingMode }}
      </el-descriptions-item>
      <el-descriptions-item label="最高授信比例">
        {{ (currentRow.maxLtv * 100).toFixed(0) }}%
      </el-descriptions-item>
      <el-descriptions-item label="最长期限">
        {{ currentRow.maxTermDays }} 天
      </el-descriptions-item>
      <el-descriptions-item label="还款方式" :span="2">
        {{ currentRow.repayMethod }}
      </el-descriptions-item>
      <el-descriptions-item label="核心授信依据" :span="2">
        {{ currentRow.coreCreditBasis }}
      </el-descriptions-item>
      <el-descriptions-item label="关键风控要点" :span="2">
        {{ currentRow.riskControlKey }}
      </el-descriptions-item>
      <el-descriptions-item label="状态">
        {{ currentRow.status }}
      </el-descriptions-item>
      <el-descriptions-item label="创建时间">
        {{ currentRow.createTime }}
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="detailVisible = false">关 闭</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
/**
 * 融资产品行结构
 * 注意：目前全部为前端本地 mock 数据，
 * 后端接口开发好以后，可以把 getList 替换成真实接口调用。
 */
interface FinanceProductRow {
  id: number
  name: string
  customerType: string
  financingMode: string
  maxLtv: number // 0~1，例如 0.7 表示 70%
  maxTermDays: number
  repayMethod: string
  coreCreditBasis: string
  riskControlKey: string
  status: '启用' | '停用'
  createTime: string
}

defineOptions({
  name: 'CreditFinanceProduct'
})

// ---------- 搜索相关 ----------
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  customerType: '',
  financingMode: ''
})

const queryFormRef = ref()

const customerTypeOptions = [
  { label: '上游生产型企业', value: '上游生产型企业' },
  { label: '上游贸易型企业', value: '上游贸易型企业' },
  { label: '下游贸易型经销商', value: '下游贸易型经销商' }
]

const financingModeOptions = [
  { label: '仓单质押融资', value: '仓单质押融资' },
  { label: '订单+应收账款融资', value: '订单+应收账款融资' },
  { label: '未来货权质押（预付款）', value: '未来货权质押（预付款）' },
  { label: '预付款融资', value: '预付款融资' },
  { label: '存货质押融资', value: '存货质押融资' },
  { label: '应收账款池融资', value: '应收账款池融资' }
]

// ---------- 列表数据（本地 mock） ----------
const allData: FinanceProductRow[] = [
  {
    id: 1,
    name: '上游生产型-仓单质押融资',
    customerType: '上游生产型企业',
    financingMode: '仓单质押融资',
    maxLtv: 0.7,
    maxTermDays: 180,
    repayMethod: '到期一次性还本付息，支持按批次货物滚动置换',
    coreCreditBasis:
      '以第三方监管仓单确权的原粮存货为主要授信依据，结合近3年种植面积与亩产数据、与核心企业的长期采购合同及履约记录。',
    riskControlKey:
      '第三方仓储+仓单确权；货物集中入监管仓；按市场价格折扣动态调整质押率；定期盘点与质量抽检。',
    status: '启用',
    createTime: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    name: '上游生产型-订单+应收账款融资',
    customerType: '上游生产型企业',
    financingMode: '订单+应收账款融资',
    maxLtv: 0.8,
    maxTermDays: 180,
    repayMethod: '以核心企业回款为第一还款来源，到期对未回款部分进行差额追偿',
    coreCreditBasis:
      '以核心企业已签署的采购订单及形成的应收账款为基础，结合近3~5年与核心企业的历史交易记录和结算习惯。',
    riskControlKey:
      '核心企业确认应收账款并完成转让登记；回款路径闭环管理；对应收账款集中度和逾期率进行持续监测。',
    status: '启用',
    createTime: '2024-01-20 09:30:00'
  },
  {
    id: 3,
    name: '上游贸易型-未来货权质押（预付款）',
    customerType: '上游贸易型企业',
    financingMode: '未来货权质押（预付款）',
    maxLtv: 0.7,
    maxTermDays: 150,
    repayMethod: '按约定销售回款节奏分期归还，可与提货节奏联动设置还款计划',
    coreCreditBasis:
      '以贸易商与核心企业签订的年度/长期供货协议以及持续、稳定的历史提货记录为授信基础，关注渠道稳定性和自身资金周转能力。',
    riskControlKey:
      '金融机构替贸易商向上游支付货款取得未来货权，货物到仓后办理质押；严格控制授信额度与实际贸易规模的匹配。',
    status: '启用',
    createTime: '2024-02-01 14:12:00'
  },
  {
    id: 4,
    name: '下游贸易型-预付款渠道融资',
    customerType: '下游贸易型经销商',
    financingMode: '预付款融资',
    maxLtv: 0.8,
    maxTermDays: 120,
    repayMethod: '按月等额归还或随销售回款按比例归还',
    coreCreditBasis:
      '以经销商与核心企业签订的分销/经销协议、历史提货数据和终端销售数据为核心授信依据，重点考察销售区域覆盖和终端客户稳定性。',
    riskControlKey:
      '经销商销售回款必须进入监管回款账户，用于归还预付款融资；监控销售节奏和库存周转率，防止渠道压货。',
    status: '启用',
    createTime: '2024-02-10 11:05:00'
  },
  {
    id: 5,
    name: '下游贸易型-存货质押融资',
    customerType: '下游贸易型经销商',
    financingMode: '存货质押融资',
    maxLtv: 0.6,
    maxTermDays: 150,
    repayMethod: '根据存货周转情况滚动还款，可与核心企业对账周期匹配',
    coreCreditBasis:
      '以经销商已提货的产成品（如成品粮油、面粉、米面制品等）作为质押物，结合终端销售流速和历史周转率。',
    riskControlKey:
      '建立详细存货台账并对接第三方仓储或核心企业出入库系统；约定最低库存线；发生价格大幅波动时及时调整质押率。',
    status: '启用',
    createTime: '2024-02-18 16:20:00'
  },
  {
    id: 6,
    name: '下游贸易型-应收账款池融资',
    customerType: '下游贸易型经销商',
    financingMode: '应收账款池融资',
    maxLtv: 0.7,
    maxTermDays: 180,
    repayMethod: '按照池内应收账款回款节奏进行动态归还，可自动循环使用',
    coreCreditBasis:
      '以分散的终端优质买家（大型商超、连锁餐饮、加工厂等）形成的应收账款池为授信基础，关注账款分散度和历史坏账率。',
    riskControlKey:
      '应收账款转让登记并由金融机构或核心企业协助回款监控；定期对池内账款结构、账龄、集中度进行穿透分析。',
    status: '启用',
    createTime: '2024-03-01 09:00:00'
  }
]

// ---------- 列表与分页 ----------
const loading = ref(false)
const total = ref(0)
const list = ref<FinanceProductRow[]>([])
const checkedIds = ref<number[]>([])

const getList = () => {
  loading.value = true
  try {
    let filtered = allData

    if (queryParams.name) {
      filtered = filtered.filter((item) => item.name.includes(queryParams.name.trim()))
    }
    if (queryParams.customerType) {
      filtered = filtered.filter((item) => item.customerType === queryParams.customerType)
    }
    if (queryParams.financingMode) {
      filtered = filtered.filter((item) => item.financingMode === queryParams.financingMode)
    }

    total.value = filtered.length

    const start = (queryParams.pageNo - 1) * queryParams.pageSize
    const end = start + queryParams.pageSize
    list.value = filtered.slice(start, end)
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  queryParams.pageNo = 1
  queryParams.pageSize = 10
  getList()
}

// 勾选变化（目前只是简单存 ID，后续如果需要批量删除，可以直接用）
const handleRowCheckboxChange = (rows: FinanceProductRow[]) => {
  checkedIds.value = rows.map((row) => row.id)
}

// ---------- 详情弹窗 ----------
const detailVisible = ref(false)
const currentRow = ref<FinanceProductRow | null>(null)

const handleView = (row: FinanceProductRow) => {
  currentRow.value = row
  detailVisible.value = true
}

// ---------- 初始化 ----------
onMounted(() => {
  getList()
})
</script>
