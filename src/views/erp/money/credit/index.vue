<template>
  <ContentWrap title="授信额度管理">
    <!-- 查询条件 -->
    <el-form :model="queryParams" inline class="mb-2" label-width="90px">
      <el-form-item label="企业名称">
        <el-input v-model="queryParams.enterpriseName" placeholder="模糊搜索企业名称" clearable />
      </el-form-item>
      <el-form-item label="企业类型">
        <el-select
          v-model="queryParams.enterpriseType"
          placeholder="全部"
          clearable
          style="width: 160px"
        >
          <el-option label="上游生产" value="上游生产" />
          <el-option label="上游贸易" value="上游贸易" />
          <el-option label="核心企业" value="核心企业" />
          <el-option label="下游经销商" value="下游经销商" />
        </el-select>
      </el-form-item>
      <el-form-item label="授信银行">
        <el-input v-model="queryParams.bankName" placeholder="模糊搜索银行" clearable />
      </el-form-item>
      <el-form-item label="产品类型">
        <el-select
          v-model="queryParams.productName"
          placeholder="全部"
          clearable
          style="width: 180px"
        >
          <el-option label="应收融资" value="应收融资" />
          <el-option label="预付款融资" value="预付款融资" />
          <el-option label="仓单质押融资" value="仓单质押融资" />
          <el-option label="订单融资" value="订单融资" />
        </el-select>
      </el-form-item>
      <el-form-item label="授信状态">
        <el-select v-model="queryParams.status" placeholder="全部" clearable style="width: 120px">
          <el-option label="生效" value="生效" />
          <el-option label="冻结" value="冻结" />
          <el-option label="已到期" value="已到期" />
        </el-select>
      </el-form-item>
      <el-form-item label="风险等级">
        <el-select
          v-model="queryParams.riskLevel"
          placeholder="全部"
          clearable
          style="width: 120px"
        >
          <el-option label="低" value="低" />
          <el-option label="中" value="中" />
          <el-option label="高" value="高" />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 工具栏 -->
    <div class="mb-2">
      <el-button type="primary" @click="handleCreate">新增授信额度</el-button>
      <el-button @click="reloadMock">恢复示例数据</el-button>
    </div>

    <!-- 列表 -->
    <el-table :data="tableData" border stripe style="width: 100%" height="520">
      <el-table-column
        prop="enterpriseName"
        label="企业名称"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column prop="enterpriseType" label="企业类型" width="110" />
      <el-table-column
        prop="coreEnterpriseName"
        label="核心企业"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column prop="bankName" label="授信银行" min-width="180" show-overflow-tooltip />
      <el-table-column prop="productName" label="融资产品" width="130" />
      <el-table-column prop="currency" label="币种" width="70" align="center" />
      <el-table-column prop="creditLimit" label="授信额度（元）" width="150" align="right">
        <template #default="{ row }">
          {{ formatAmount(row.creditLimit) }}
        </template>
      </el-table-column>
      <el-table-column prop="usedAmount" label="已用额度（元）" width="150" align="right">
        <template #default="{ row }">
          {{ formatAmount(row.usedAmount) }}
        </template>
      </el-table-column>
      <el-table-column label="可用额度（元）" width="150" align="right">
        <template #default="{ row }">
          {{ formatAmount(row.creditLimit - row.usedAmount) }}
        </template>
      </el-table-column>
      <el-table-column label="使用率" width="90" align="center">
        <template #default="{ row }"> {{ calcUsedRatio(row) }}% </template>
      </el-table-column>
      <el-table-column prop="termRange" label="授信期限" min-width="180" show-overflow-tooltip />
      <el-table-column prop="riskLevel" label="风险等级" width="90" align="center">
        <template #default="{ row }">
          <el-tag :type="getRiskTagType(row.riskLevel)">
            {{ row.riskLevel }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="90" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="updateTime" label="最后更新时间" width="180" />
      <el-table-column fixed="right" label="操作" width="200">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="handleView(row)"> 详情 </el-button>
          <el-button link type="primary" size="small" @click="handleEdit(row)"> 编辑 </el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row)"> 删除 </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      class="mt-4"
      background
      layout="total, sizes, prev, pager, next, jumper"
      :total="filteredData.length"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[5, 10, 20, 50]"
    />

    <!-- 弹窗：新增 / 编辑 / 详情 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="720px" destroy-on-close>
      <el-form
        ref="formRef"
        :model="formModel"
        :rules="formRules"
        label-width="100px"
        :disabled="isView"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="企业名称" prop="enterpriseName">
              <el-input v-model="formModel.enterpriseName" placeholder="请输入企业名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="企业类型" prop="enterpriseType">
              <el-select v-model="formModel.enterpriseType" placeholder="请选择">
                <el-option label="上游生产" value="上游生产" />
                <el-option label="上游贸易" value="上游贸易" />
                <el-option label="核心企业" value="核心企业" />
                <el-option label="下游经销商" value="下游经销商" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="核心企业" prop="coreEnterpriseName">
              <el-input v-model="formModel.coreEnterpriseName" placeholder="如：某某面粉集团" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="授信银行" prop="bankName">
              <el-input v-model="formModel.bankName" placeholder="请输入银行名称" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="融资产品" prop="productName">
              <el-select v-model="formModel.productName" placeholder="请选择">
                <el-option label="应收融资" value="应收融资" />
                <el-option label="预付款融资" value="预付款融资" />
                <el-option label="仓单质押融资" value="仓单质押融资" />
                <el-option label="订单融资" value="订单融资" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="币种" prop="currency">
              <el-select v-model="formModel.currency">
                <el-option label="CNY" value="CNY" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="授信额度" prop="creditLimit">
              <el-input
                v-model.number="formModel.creditLimit"
                placeholder="单位：元"
                type="number"
                min="0"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="已用额度" prop="usedAmount">
              <el-input
                v-model.number="formModel.usedAmount"
                placeholder="单位：元"
                type="number"
                min="0"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="授信期限" prop="termRange">
              <el-input v-model="formModel.termRange" placeholder="例如：2025-01-01 ~ 2025-12-31" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="风险等级" prop="riskLevel">
              <el-select v-model="formModel.riskLevel" placeholder="请选择">
                <el-option label="低" value="低" />
                <el-option label="中" value="中" />
                <el-option label="高" value="高" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="授信状态" prop="status">
              <el-select v-model="formModel.status" placeholder="请选择">
                <el-option label="生效" value="生效" />
                <el-option label="冻结" value="冻结" />
                <el-option label="已到期" value="已到期" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="企业编码">
              <el-input v-model="formModel.enterpriseCode" placeholder="可选，用于对接外部系统" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注">
          <el-input
            v-model="formModel.remark"
            type="textarea"
            :rows="3"
            placeholder="授信审批要点、特殊条款等"
          />
        </el-form-item>
      </el-form>

      <template #footer v-if="!isView">
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="handleSubmit"> 保 存（仅前端） </el-button>
        </span>
      </template>
    </el-dialog>
  </ContentWrap>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { ContentWrap } from '@/components/ContentWrap'

defineOptions({ name: 'FinanceCreditLineList' })

type CreditStatus = '生效' | '冻结' | '已到期'
type RiskLevel = '低' | '中' | '高'
type EnterpriseType = '上游生产' | '上游贸易' | '核心企业' | '下游经销商'

interface CreditLine {
  id: number
  enterpriseName: string
  enterpriseCode: string
  enterpriseType: EnterpriseType
  coreEnterpriseName: string
  bankName: string
  productName: string
  currency: string
  creditLimit: number
  usedAmount: number
  termRange: string
  riskLevel: RiskLevel
  status: CreditStatus
  updateTime: string
  remark?: string
}

/** ====== 假数据：可随时改字段 / 文案 ====== */
const buildMockData = (): CreditLine[] => [
  {
    id: 1,
    enterpriseName: '丰收农场合作社',
    enterpriseCode: 'E20240001',
    enterpriseType: '上游生产',
    coreEnterpriseName: '华麦面粉集团',
    bankName: '中国农业发展银行 某市支行',
    productName: '仓单质押融资',
    currency: 'CNY',
    creditLimit: 5_000_000,
    usedAmount: 3_200_000,
    termRange: '2025-01-01 ~ 2025-12-31',
    riskLevel: '低',
    status: '生效',
    updateTime: '2025-11-20 10:30:00',
    remark: '以小麦标准仓单质押，质押率 70%'
  },
  {
    id: 2,
    enterpriseName: '鲁北粮贸有限公司',
    enterpriseCode: 'E20240002',
    enterpriseType: '上游贸易',
    coreEnterpriseName: '华麦面粉集团',
    bankName: '某股份制银行 总行营业部',
    productName: '订单融资',
    currency: 'CNY',
    creditLimit: 8_000_000,
    usedAmount: 2_500_000,
    termRange: '2025-03-01 ~ 2026-02-28',
    riskLevel: '中',
    status: '生效',
    updateTime: '2025-11-18 16:05:00',
    remark: '绑定核心企业年度采购合同'
  },
  {
    id: 3,
    enterpriseName: '金禾面粉集团',
    enterpriseCode: 'E20240003',
    enterpriseType: '核心企业',
    coreEnterpriseName: '金禾面粉集团',
    bankName: '国有大型银行 总行',
    productName: '应收融资',
    currency: 'CNY',
    creditLimit: 20_000_000,
    usedAmount: 18_000_000,
    termRange: '2024-10-01 ~ 2025-09-30',
    riskLevel: '低',
    status: '生效',
    updateTime: '2025-11-19 09:20:00',
    remark: '对上下游开放保理额度'
  },
  {
    id: 4,
    enterpriseName: '华东区域经销商一部',
    enterpriseCode: 'E20240004',
    enterpriseType: '下游经销商',
    coreEnterpriseName: '金禾面粉集团',
    bankName: '城市商业银行 华东支行',
    productName: '预付款融资',
    currency: 'CNY',
    creditLimit: 3_000_000,
    usedAmount: 1_800_000,
    termRange: '2025-01-15 ~ 2025-07-14',
    riskLevel: '中',
    status: '生效',
    updateTime: '2025-11-15 14:12:00',
    remark: '回款主要来自连锁商超'
  },
  {
    id: 5,
    enterpriseName: '南方粮贸仓储中心',
    enterpriseCode: 'E20240005',
    enterpriseType: '上游贸易',
    coreEnterpriseName: '华麦面粉集团',
    bankName: '中国农业银行 XX支行',
    productName: '仓单质押融资',
    currency: 'CNY',
    creditLimit: 6_000_000,
    usedAmount: 6_000_000,
    termRange: '2024-06-01 ~ 2025-05-31',
    riskLevel: '高',
    status: '已到期',
    updateTime: '2025-10-01 09:00:00',
    remark: '存量仓单已全部解押，待续作'
  },
  {
    id: 6,
    enterpriseName: '华北渠道经销商二部',
    enterpriseCode: 'E20240006',
    enterpriseType: '下游经销商',
    coreEnterpriseName: '金禾面粉集团',
    bankName: '某股份制银行 华北分行',
    productName: '应收融资',
    currency: 'CNY',
    creditLimit: 4_000_000,
    usedAmount: 2_000_000,
    termRange: '2025-02-01 ~ 2026-01-31',
    riskLevel: '中',
    status: '冻结',
    updateTime: '2025-11-10 11:20:00',
    remark: '因回款逾期，被暂时冻结'
  }
]

const list = ref<CreditLine[]>(buildMockData())

/** ====== 查询相关 ====== */
const queryParams = reactive({
  enterpriseName: '',
  enterpriseType: '' as '' | EnterpriseType,
  bankName: '',
  productName: '',
  status: '' as '' | CreditStatus,
  riskLevel: '' as '' | RiskLevel
})

const currentPage = ref(1)
const pageSize = ref(10)

const filteredData = computed(() =>
  list.value.filter((item) => {
    if (queryParams.enterpriseName && !item.enterpriseName.includes(queryParams.enterpriseName)) {
      return false
    }
    if (queryParams.enterpriseType && item.enterpriseType !== queryParams.enterpriseType) {
      return false
    }
    if (queryParams.bankName && !item.bankName.includes(queryParams.bankName)) {
      return false
    }
    if (queryParams.productName && item.productName !== queryParams.productName) {
      return false
    }
    if (queryParams.status && item.status !== queryParams.status) {
      return false
    }
    if (queryParams.riskLevel && item.riskLevel !== queryParams.riskLevel) {
      return false
    }
    return true
  })
)

const tableData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredData.value.slice(start, end)
})

const handleQuery = () => {
  currentPage.value = 1
}

const resetQuery = () => {
  queryParams.enterpriseName = ''
  queryParams.enterpriseType = ''
  queryParams.bankName = ''
  queryParams.productName = ''
  queryParams.status = ''
  queryParams.riskLevel = ''
  currentPage.value = 1
}

/** ====== 新增 / 编辑 / 详情弹窗 ====== */
const dialogVisible = ref(false)
const dialogTitle = ref('')

type DialogMode = 'create' | 'edit' | 'view'
const dialogMode = ref<DialogMode>('create')
const isView = computed(() => dialogMode.value === 'view')

const formRef = ref<FormInstance>()
const formModel = reactive<Partial<CreditLine>>({})

const formRules = {
  enterpriseName: [{ required: true, message: '请输入企业名称', trigger: 'blur' }],
  enterpriseType: [{ required: true, message: '请选择企业类型', trigger: 'change' }],
  bankName: [{ required: true, message: '请输入授信银行', trigger: 'blur' }],
  productName: [{ required: true, message: '请选择融资产品', trigger: 'change' }],
  currency: [{ required: true, message: '请选择币种', trigger: 'change' }],
  creditLimit: [{ required: true, message: '请输入授信额度', trigger: 'blur' }],
  usedAmount: [{ required: true, message: '请输入已用额度', trigger: 'blur' }],
  termRange: [{ required: true, message: '请输入授信期限', trigger: 'blur' }],
  riskLevel: [{ required: true, message: '请选择风险等级', trigger: 'change' }],
  status: [{ required: true, message: '请选择授信状态', trigger: 'change' }]
}

const openDialog = (mode: DialogMode, row?: CreditLine) => {
  dialogMode.value = mode
  if (mode === 'create') {
    dialogTitle.value = '新增授信额度'
    Object.assign(formModel, {
      id: undefined,
      enterpriseName: '',
      enterpriseCode: '',
      enterpriseType: '',
      coreEnterpriseName: '',
      bankName: '',
      productName: '',
      currency: 'CNY',
      creditLimit: 0,
      usedAmount: 0,
      termRange: '',
      riskLevel: '中',
      status: '生效',
      remark: ''
    })
  } else if (row) {
    dialogTitle.value = mode === 'edit' ? '编辑授信额度' : '授信额度详情'
    Object.assign(formModel, row)
  }
  dialogVisible.value = true
}

const handleCreate = () => {
  openDialog('create')
}

const handleEdit = (row: CreditLine) => {
  openDialog('edit', row)
}

const handleView = (row: CreditLine) => {
  openDialog('view', row)
}

const handleSubmit = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  if (dialogMode.value === 'edit' && formModel.id != null) {
    const idx = list.value.findIndex((item) => item.id === formModel.id)
    if (idx !== -1) {
      list.value[idx] = {
        ...list.value[idx],
        ...(formModel as CreditLine),
        updateTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
      }
    }
  } else if (dialogMode.value === 'create') {
    const maxId = list.value.reduce((max, item) => Math.max(max, item.id), 0)
    list.value.push({
      ...(formModel as CreditLine),
      id: maxId + 1,
      updateTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    })
  }

  dialogVisible.value = false
  ElMessage.success('已保存（当前仅前端假数据，未调用后端接口）')
}

const handleDelete = (row: CreditLine) => {
  ElMessageBox.confirm(
    `确认删除企业【${row.enterpriseName}】的授信记录吗？该操作仅影响当前前端假数据。`,
    '提示',
    {
      type: 'warning'
    }
  ).then(() => {
    list.value = list.value.filter((item) => item.id !== row.id)
    ElMessage.success('已删除（仅前端假数据）')
  })
}

/** ====== 工具函数 ====== */
const formatAmount = (amount: number) =>
  amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const calcUsedRatio = (row: CreditLine) => {
  if (!row.creditLimit) return 0
  const ratio = (row.usedAmount / row.creditLimit) * 100
  return Math.round(ratio)
}

const getStatusTagType = (status: CreditStatus) => {
  switch (status) {
    case '生效':
      return 'success'
    case '冻结':
      return 'warning'
    case '已到期':
      return 'danger'
    default:
      return ''
  }
}

const getRiskTagType = (risk: RiskLevel) => {
  switch (risk) {
    case '低':
      return 'success'
    case '中':
      return 'warning'
    case '高':
      return 'danger'
    default:
      return ''
  }
}

/** 恢复假数据 */
const reloadMock = () => {
  list.value = buildMockData()
  currentPage.value = 1
  ElMessage.success('已恢复示例数据')
}
</script>

<style scoped>
.mb-2 {
  margin-bottom: 12px;
}
.mt-4 {
  margin-top: 16px;
}
</style>
