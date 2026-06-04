<template>
  <ContentWrap title="物流提单信息">
    <!-- 查询条件 -->
    <el-form :model="queryParams" label-width="100px" class="mb-15px" :inline="true">
      <el-form-item label="提单编号">
        <el-input
          v-model="queryParams.blNo"
          placeholder="支持模糊查询提单号"
          clearable
          style="width: 220px"
        />
      </el-form-item>
      <el-form-item label="核心企业">
        <el-input
          v-model="queryParams.coreEnterpriseName"
          placeholder="核心企业名称"
          clearable
          style="width: 220px"
        />
      </el-form-item>
      <el-form-item label="上游供应商">
        <el-input
          v-model="queryParams.supplierName"
          placeholder="上游贸易/生产企业"
          clearable
          style="width: 220px"
        />
      </el-form-item>
      <el-form-item label="运输方式">
        <el-select
          v-model="queryParams.transportMode"
          placeholder="全部"
          clearable
          style="width: 160px"
        >
          <el-option
            v-for="item in transportModeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="货物状态">
        <el-select
          v-model="queryParams.cargoStatus"
          placeholder="全部"
          clearable
          style="width: 160px"
        >
          <el-option
            v-for="item in cargoStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="货权状态">
        <el-select
          v-model="queryParams.pledgeStatus"
          placeholder="全部"
          clearable
          style="width: 160px"
        >
          <el-option
            v-for="item in pledgeStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="handleSearch"> 查询 </el-button>
        <el-button @click="handleReset"> 重置 </el-button>
      </el-form-item>
    </el-form>

    <!-- 提单列表 -->
    <el-table :data="tableData" border stripe style="width: 100%" height="580px">
      <el-table-column type="index" label="#" width="60" align="center" />
      <el-table-column prop="blNo" label="提单编号" min-width="160" show-overflow-tooltip />
      <el-table-column
        prop="coreEnterpriseName"
        label="核心企业"
        min-width="190"
        show-overflow-tooltip
      />
      <el-table-column
        prop="supplierName"
        label="上游供应商"
        min-width="190"
        show-overflow-tooltip
      />
      <el-table-column prop="buyerName" label="下游客户" min-width="190" show-overflow-tooltip />
      <el-table-column prop="cargoName" label="货物名称" min-width="140" show-overflow-tooltip />
      <el-table-column label="数量" min-width="120">
        <template #default="scope">
          {{ scope.row.quantity }} {{ scope.row.quantityUnit }}
        </template>
      </el-table-column>
      <el-table-column label="起运地 → 目的地" min-width="220" show-overflow-tooltip>
        <template #default="scope">
          {{ scope.row.departurePort }} → {{ scope.row.arrivalPort }}
        </template>
      </el-table-column>
      <el-table-column label="发货 / 预计到达" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          {{ scope.row.loadingDate }} / {{ scope.row.etaDate }}
        </template>
      </el-table-column>
      <el-table-column label="货物状态" width="120" align="center">
        <template #default="scope">
          <el-tag :type="getCargoStatusTagType(scope.row.cargoStatus)">
            {{ getCargoStatusLabel(scope.row.cargoStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="货权状态" width="120" align="center">
        <template #default="scope">
          <el-tag :type="getPledgeStatusTagType(scope.row.pledgeStatus)">
            {{ getPledgeStatusLabel(scope.row.pledgeStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        prop="warehouseName"
        label="监管仓库"
        min-width="190"
        show-overflow-tooltip
      />
      <el-table-column
        prop="creditApplyNo"
        label="关联授信申请"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column label="操作" width="120" fixed="right" align="center">
        <template #default="scope">
          <el-button type="primary" link @click="handleView(scope.row)"> 详情 </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <Pagination
      v-model:page="pagination.page"
      v-model:limit="pagination.limit"
      :total="pagination.total"
      @pagination="handlePageChange"
    />
  </ContentWrap>

  <!-- 详情抽屉 -->
  <el-drawer
    v-model="detailVisible"
    size="60%"
    :title="`提单详情：${currentRow && currentRow.blNo}`"
  >
    <el-descriptions v-if="currentRow" :column="2" border size="small">
      <el-descriptions-item label="提单编号">
        {{ currentRow.blNo }}
      </el-descriptions-item>
      <el-descriptions-item label="核心企业">
        {{ currentRow.coreEnterpriseName }}
      </el-descriptions-item>
      <el-descriptions-item label="上游供应商">
        {{ currentRow.supplierName }}
      </el-descriptions-item>
      <el-descriptions-item label="下游客户">
        {{ currentRow.buyerName }}
      </el-descriptions-item>

      <el-descriptions-item label="货物名称">
        {{ currentRow.cargoName }}
      </el-descriptions-item>
      <el-descriptions-item label="数量">
        {{ currentRow.quantity }} {{ currentRow.quantityUnit }}
      </el-descriptions-item>
      <el-descriptions-item label="运输方式">
        {{ getTransportModeLabel(currentRow.transportMode) }}
      </el-descriptions-item>
      <el-descriptions-item label="船名/车牌/车次">
        {{ currentRow.vesselOrVehicleNo }}
      </el-descriptions-item>

      <el-descriptions-item label="起运地">
        {{ currentRow.departurePort }}
      </el-descriptions-item>
      <el-descriptions-item label="目的地/到货站">
        {{ currentRow.arrivalPort }}
      </el-descriptions-item>
      <el-descriptions-item label="发货日期">
        {{ currentRow.loadingDate }}
      </el-descriptions-item>
      <el-descriptions-item label="预计到达日期">
        {{ currentRow.etaDate }}
      </el-descriptions-item>

      <el-descriptions-item label="监管仓库">
        {{ currentRow.warehouseName }}
      </el-descriptions-item>
      <el-descriptions-item label="货物状态">
        {{ getCargoStatusLabel(currentRow.cargoStatus) }}
      </el-descriptions-item>
      <el-descriptions-item label="货权状态">
        {{ getPledgeStatusLabel(currentRow.pledgeStatus) }}
      </el-descriptions-item>
      <el-descriptions-item label="融资模式">
        {{ currentRow.financingMode }}
      </el-descriptions-item>

      <el-descriptions-item label="上游采购合同号">
        {{ currentRow.upstreamContractNo }}
      </el-descriptions-item>
      <el-descriptions-item label="下游销售合同号">
        {{ currentRow.downstreamContractNo }}
      </el-descriptions-item>
      <el-descriptions-item label="发票号">
        {{ currentRow.invoiceNo }}
      </el-descriptions-item>
      <el-descriptions-item label="仓单号">
        {{ currentRow.warehouseReceiptNo }}
      </el-descriptions-item>
      <el-descriptions-item label="保险单号">
        {{ currentRow.insurancePolicyNo }}
      </el-descriptions-item>
      <el-descriptions-item label="授信申请编号">
        {{ currentRow.creditApplyNo }}
      </el-descriptions-item>

      <el-descriptions-item label="备注" :span="2">
        {{ currentRow.remark || '-' }}
      </el-descriptions-item>
    </el-descriptions>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ContentWrap } from '@/components/ContentWrap'
import Pagination from '@/components/Pagination/index.vue'

defineOptions({ name: 'CreditLogisticsWaybill' })

type TransportMode = 'SEA' | 'RAIL' | 'ROAD' | 'RIVER'
type PledgeStatus = 'UNPLEDGED' | 'PLEDGED' | 'RELEASED'
type CargoStatus = 'IN_TRANSIT' | 'ARRIVED_PORT' | 'IN_WAREHOUSE' | 'ABNORMAL'

interface LogisticsWaybill {
  id: number
  blNo: string
  coreEnterpriseName: string
  supplierName: string
  buyerName: string
  cargoName: string
  quantity: number
  quantityUnit: string
  transportMode: TransportMode
  vesselOrVehicleNo: string
  departurePort: string
  arrivalPort: string
  loadingDate: string
  etaDate: string
  warehouseName: string
  pledgeStatus: PledgeStatus
  cargoStatus: CargoStatus
  upstreamContractNo: string
  downstreamContractNo: string
  invoiceNo: string
  warehouseReceiptNo: string
  insurancePolicyNo: string
  creditApplyNo: string
  financingMode: string
  remark?: string
}

/** 查询条件 */
const queryParams = reactive({
  blNo: '',
  coreEnterpriseName: '',
  supplierName: '',
  transportMode: '' as TransportMode | '',
  cargoStatus: '' as CargoStatus | '',
  pledgeStatus: '' as PledgeStatus | ''
})

/** 下拉枚举 */
const transportModeOptions: Array<{ label: string; value: TransportMode }> = [
  { label: '海运', value: 'SEA' },
  { label: '铁路', value: 'RAIL' },
  { label: '公路', value: 'ROAD' },
  { label: '内河水运', value: 'RIVER' }
]

const cargoStatusOptions: Array<{ label: string; value: CargoStatus }> = [
  { label: '在途', value: 'IN_TRANSIT' },
  { label: '已到港/口岸', value: 'ARRIVED_PORT' },
  { label: '已入库（监管仓）', value: 'IN_WAREHOUSE' },
  { label: '异常', value: 'ABNORMAL' }
]

const pledgeStatusOptions: Array<{ label: string; value: PledgeStatus }> = [
  { label: '未质押', value: 'UNPLEDGED' },
  { label: '已质押', value: 'PLEDGED' },
  { label: '已释放', value: 'RELEASED' }
]

/** 业务相关的 Mock 提单数据（可后续替换为后端分页接口） */
const mockWaybillList = ref<LogisticsWaybill[]>([
  {
    id: 1,
    blNo: 'CBL2024-0001',
    coreEnterpriseName: '中粮粮油工业（连云港）有限公司',
    supplierName: '巴西嘉年农产贸易有限公司',
    buyerName: '上海裕达粮油贸易有限公司',
    cargoName: '进口大豆',
    quantity: 3000,
    quantityUnit: '吨',
    transportMode: 'SEA',
    vesselOrVehicleNo: 'MV GOLDEN RIO / GR2405',
    departurePort: '巴西桑托斯港',
    arrivalPort: '江苏连云港港',
    loadingDate: '2024-09-12',
    etaDate: '2024-10-08',
    warehouseName: '连云港中储粮监管仓',
    pledgeStatus: 'PLEDGED',
    cargoStatus: 'IN_TRANSIT',
    upstreamContractNo: 'UP-PO-2024-0901',
    downstreamContractNo: 'DN-SO-2024-1001',
    invoiceNo: 'INV-2024-0901',
    warehouseReceiptNo: 'WH-2024-1001',
    insurancePolicyNo: 'PICC-MARINE-2024-0001',
    creditApplyNo: 'CR-2024-DS-0003',
    financingMode: '未来货权质押融资（预付款融资）',
    remark: '核心企业预付货款，银行控制提单正本和仓单，货物到港后直入第三方监管仓。'
  },
  {
    id: 2,
    blNo: 'CBL2024-0002',
    coreEnterpriseName: '华北粮油工业集团有限公司',
    supplierName: '黑龙江北安农场',
    buyerName: '山东丰盛饲料有限公司',
    cargoName: '玉米',
    quantity: 1200,
    quantityUnit: '吨',
    transportMode: 'RAIL',
    vesselOrVehicleNo: 'K2638/2639 次粮食专列',
    departurePort: '黑龙江北安站',
    arrivalPort: '山东临沂站',
    loadingDate: '2024-10-01',
    etaDate: '2024-10-05',
    warehouseName: '临沂金谷粮库监管仓',
    pledgeStatus: 'PLEDGED',
    cargoStatus: 'IN_WAREHOUSE',
    upstreamContractNo: 'UP-PO-2024-0920',
    downstreamContractNo: 'DN-SO-2024-1005',
    invoiceNo: 'INV-2024-0920',
    warehouseReceiptNo: 'WH-2024-1010',
    insurancePolicyNo: 'PICC-RAIL-2024-0008',
    creditApplyNo: 'CR-2024-UP-0008',
    financingMode: '仓单质押融资（存货质押）',
    remark: '上游贸易商持有第三方监管仓仓单，作为授信主要抵质押物，货物周转频率高。'
  },
  {
    id: 3,
    blNo: 'CBL2024-0003',
    coreEnterpriseName: '益海嘉里粮油工业有限公司',
    supplierName: '益海嘉里粮油工业有限公司',
    buyerName: '杭州味香餐饮管理有限公司',
    cargoName: '大豆油（一级）',
    quantity: 600,
    quantityUnit: '吨',
    transportMode: 'ROAD',
    vesselOrVehicleNo: '浙A12345 / 浙A67890 车队',
    departurePort: '宁波保税区成品油库',
    arrivalPort: '杭州城区各终端仓库',
    loadingDate: '2024-11-02',
    etaDate: '2024-11-03',
    warehouseName: '杭州味香中央厨房仓库',
    pledgeStatus: 'UNPLEDGED',
    cargoStatus: 'IN_WAREHOUSE',
    upstreamContractNo: 'UP-PO-2024-1015',
    downstreamContractNo: 'DN-SO-2024-1102',
    invoiceNo: 'INV-2024-1015',
    warehouseReceiptNo: 'WH-2024-1103',
    insurancePolicyNo: 'PICC-ROAD-2024-0210',
    creditApplyNo: 'CR-2024-DN-0001',
    financingMode: '下游预付款融资，销售回款封闭管理',
    remark: '下游餐饮企业使用回款账户闭环，终端销售回款优先归还融资，降低下游信用风险。'
  },
  {
    id: 4,
    blNo: 'CBL2024-0004',
    coreEnterpriseName: '某粮油集团有限公司',
    supplierName: '乌克兰谷物出口商 UGE',
    buyerName: '广州华粤粮油贸易有限公司',
    cargoName: '小麦',
    quantity: 5000,
    quantityUnit: '吨',
    transportMode: 'SEA',
    vesselOrVehicleNo: 'MV SILVER SKY / SS2410',
    departurePort: '乌克兰敖德萨港',
    arrivalPort: '广东广州南沙港',
    loadingDate: '2024-08-18',
    etaDate: '2024-09-10',
    warehouseName: '南沙保税区监管仓',
    pledgeStatus: 'RELEASED',
    cargoStatus: 'ABNORMAL',
    upstreamContractNo: 'UP-PO-2024-0810',
    downstreamContractNo: 'DN-SO-2024-0910',
    invoiceNo: 'INV-2024-0810',
    warehouseReceiptNo: 'WH-2024-0915',
    insurancePolicyNo: 'PICC-MARINE-2024-0030',
    creditApplyNo: 'CR-2024-RISK-0002',
    financingMode: '提单质押 + 信用保证保险',
    remark: '到港后部分货物因品质问题被索赔，标记为异常单，需人工跟踪追偿及风险处置。'
  }
])

/** 分页 */
const pagination = reactive({
  page: 1,
  limit: 10,
  total: mockWaybillList.value.length
})

/** 过滤 + 分页后的数据 */
const filteredList = computed(() => {
  return mockWaybillList.value.filter((item) => {
    if (queryParams.blNo && !item.blNo.includes(queryParams.blNo)) return false
    if (
      queryParams.coreEnterpriseName &&
      !item.coreEnterpriseName.includes(queryParams.coreEnterpriseName)
    ) {
      return false
    }
    if (queryParams.supplierName && !item.supplierName.includes(queryParams.supplierName)) {
      return false
    }
    if (queryParams.transportMode && item.transportMode !== queryParams.transportMode) {
      return false
    }
    if (queryParams.cargoStatus && item.cargoStatus !== queryParams.cargoStatus) {
      return false
    }
    if (queryParams.pledgeStatus && item.pledgeStatus !== queryParams.pledgeStatus) {
      return false
    }
    return true
  })
})

const tableData = computed(() => {
  const start = (pagination.page - 1) * pagination.limit
  const end = start + pagination.limit
  return filteredList.value.slice(start, end)
})

/** 查询 / 重置 / 分页 */
const handleSearch = () => {
  pagination.page = 1
  pagination.total = filteredList.value.length
}

const handleReset = () => {
  queryParams.blNo = ''
  queryParams.coreEnterpriseName = ''
  queryParams.supplierName = ''
  queryParams.transportMode = ''
  queryParams.cargoStatus = ''
  queryParams.pledgeStatus = ''
  pagination.page = 1
  pagination.total = filteredList.value.length
}

const handlePageChange = ({ page, limit }: { page: number; limit: number }) => {
  pagination.page = page
  pagination.limit = limit
}

/** 详情 */
const detailVisible = ref(false)
const currentRow = ref<LogisticsWaybill | null>(null)

const handleView = (row: LogisticsWaybill) => {
  currentRow.value = row
  detailVisible.value = true
}

/** 显示用 label & tag 类型 */
const getTransportModeLabel = (mode: TransportMode) => {
  const map: Record<TransportMode, string> = {
    SEA: '海运',
    RAIL: '铁路',
    ROAD: '公路',
    RIVER: '内河水运'
  }
  return map[mode] || '-'
}

const getCargoStatusLabel = (status: CargoStatus) => {
  const map: Record<CargoStatus, string> = {
    IN_TRANSIT: '在途',
    ARRIVED_PORT: '已到港/口岸',
    IN_WAREHOUSE: '已入库（监管仓）',
    ABNORMAL: '异常'
  }
  return map[status] || '-'
}

const getPledgeStatusLabel = (status: PledgeStatus) => {
  const map: Record<PledgeStatus, string> = {
    UNPLEDGED: '未质押',
    PLEDGED: '已质押',
    RELEASED: '已释放'
  }
  return map[status] || '-'
}

const getCargoStatusTagType = (status: CargoStatus) => {
  switch (status) {
    case 'IN_TRANSIT':
      return 'primary'
    case 'ARRIVED_PORT':
    case 'IN_WAREHOUSE':
      return 'success'
    case 'ABNORMAL':
      return 'danger'
    default:
      return 'info'
  }
}

const getPledgeStatusTagType = (status: PledgeStatus) => {
  switch (status) {
    case 'PLEDGED':
      return 'warning'
    case 'RELEASED':
      return 'success'
    case 'UNPLEDGED':
    default:
      return 'info'
  }
}
</script>
