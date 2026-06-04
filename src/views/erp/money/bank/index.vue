<template>
  <!-- 搜索条件 -->
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :model="queryParams"
      :inline="true"
      label-width="90px"
      class="-mb-15px"
    >
      <el-form-item label="机构名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入金融机构名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="机构类型" prop="institutionType">
        <el-select
          v-model="queryParams.institutionType"
          placeholder="请选择机构类型"
          clearable
          class="!w-240px"
        >
          <el-option label="国有银行" value="国有银行" />
          <el-option label="政策性银行" value="政策性银行" />
          <el-option label="股份制银行" value="股份制银行" />
          <el-option label="城商行" value="城商行" />
          <el-option label="农商行 / 村镇银行" value="农商行/村镇银行" />
          <el-option label="保理公司" value="保理公司" />
          <el-option label="担保公司" value="担保公司" />
          <el-option label="小贷公司" value="小贷公司" />
        </el-select>
      </el-form-item>

      <el-form-item label="支持客户类型" prop="customerStage">
        <el-select
          v-model="queryParams.customerStage"
          placeholder="请选择支持的客户类型"
          clearable
          class="!w-240px"
        >
          <el-option label="上游生产型企业" value="上游生产型企业" />
          <el-option label="上游贸易型企业" value="上游贸易型企业" />
          <el-option label="下游贸易型企业" value="下游贸易型企业" />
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
        <!-- 新增按钮，后端就绪后可以改成真正的创建逻辑 -->
        <!--
        <el-button
          type="primary"
          plain
          @click="handleCreate"
          v-hasPermi="['credit:financial-institution:create']"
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
      <el-table-column label="机构名称" prop="name" min-width="180" show-overflow-tooltip />
      <el-table-column label="机构类型" prop="institutionType" width="130" align="center" />
      <el-table-column label="合作层级" prop="level" width="110" align="center" />
      <el-table-column label="所在区域" prop="region" min-width="140" />
      <el-table-column label="主要授信产品" min-width="220">
        <template #default="scope">
          <el-tag
            v-for="item in scope.row.mainProducts"
            :key="item"
            size="small"
            class="mr-5px mb-5px"
          >
            {{ item }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="重点支持客户类型" min-width="200">
        <template #default="scope">
          <el-tag
            v-for="item in scope.row.applicableCustomerStages"
            :key="item"
            type="success"
            size="small"
            class="mr-5px mb-5px"
          >
            {{ item }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column
        label="风控关注要点"
        prop="riskFocus"
        min-width="260"
        show-overflow-tooltip
      />

      <el-table-column label="联系人" prop="contactPerson" width="90" align="center" />
      <el-table-column label="联系电话" prop="contactPhone" width="130" align="center" />

      <!-- 操作列：目前只做占位，将来接后端后可加 编辑 / 删除 / 详情 -->
      <!--
      <el-table-column label="操作" width="160" align="center" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleEdit(scope.row)"
            v-hasPermi="['credit:financial-institution:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['credit:financial-institution:delete']"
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
  name: 'CreditFinancialInstitution'
})

/** 金融机构信息 VO，与后端 VO 保持一个大致结构，方便后续对接 */
interface FinancialInstitution {
  id: number
  name: string
  institutionType: string
  level: string
  region: string
  mainProducts: string[]
  applicableCustomerStages: string[]
  riskFocus: string
  contactPerson: string
  contactPhone: string
  remark?: string
}

/** mock 数据：结合《上下游客户授信依据要素》中提到的融资模式和授信要点 */
const allData = ref<FinancialInstitution[]>([
  {
    id: 1,
    name: '中国农业银行 XX 分行',
    institutionType: '国有银行',
    level: '核心合作',
    region: '华东 · 江苏省',
    mainProducts: ['应收账款融资', '仓单质押融资', '订单融资'],
    applicableCustomerStages: ['上游生产型企业', '上游贸易型企业'],
    riskFocus: '重点关注土地经营权、第三方监管仓单确权、与核心企业的长期采购合同及结算记录',
    contactPerson: '张三',
    contactPhone: '13800001001',
    remark: '更偏好有政策性补贴、农业保险覆盖的种植类客户'
  },
  {
    id: 2,
    name: 'XX 农村商业银行',
    institutionType: '农商行/村镇银行',
    level: '重点合作',
    region: '华中 · 湖北省',
    mainProducts: ['订单融资', '农资采购周转贷'],
    applicableCustomerStages: ['上游生产型企业'],
    riskFocus: '关注近 3–5 年种植面积与产量的稳定性、政府补贴及农业保险情况',
    contactPerson: '李四',
    contactPhone: '13900002002',
    remark: '服务半径以内农场、种植合作社为主'
  },
  {
    id: 3,
    name: 'XX 股份制银行农业金融事业部',
    institutionType: '股份制银行',
    level: '战略合作',
    region: '华北 · 北京',
    mainProducts: ['应收账款融资', '应收账款池融资', '预付款融资'],
    applicableCustomerStages: ['上游贸易型企业', '下游贸易型企业'],
    riskFocus: '看重与核心企业的年贸易量、历史回款记录及下游商超/餐饮集团的信用水平',
    contactPerson: '王五',
    contactPhone: '13700003003'
  },
  {
    id: 4,
    name: 'XX 供应链保理有限公司',
    institutionType: '保理公司',
    level: '合作',
    region: '华东 · 上海',
    mainProducts: ['应收账款融资', '应收账款池融资'],
    applicableCustomerStages: ['下游贸易型企业'],
    riskFocus: '主要依托核心企业及其下游大型商超、食堂等终端的应收账款质量和分散度',
    contactPerson: '赵六',
    contactPhone: '13600004004'
  },
  {
    id: 5,
    name: 'XX 城商行普惠金融部',
    institutionType: '城商行',
    level: '一般合作',
    region: '西南 · 四川省',
    mainProducts: ['存货质押融资', '预付款融资'],
    applicableCustomerStages: ['上游贸易型企业', '下游贸易型企业'],
    riskFocus: '要求货物进入金融机构认可的第三方监管仓，关注存货周转率和在途物流管控',
    contactPerson: '钱七',
    contactPhone: '13500005005'
  },
  {
    id: 6,
    name: 'XX 农村信用联社',
    institutionType: '农商行/村镇银行',
    level: '一般合作',
    region: '西北 · 甘肃省',
    mainProducts: ['订单融资', '短期流动资金贷款'],
    applicableCustomerStages: ['上游生产型企业'],
    riskFocus: '重点核实种植合同真实性、产销对接情况及农户 / 合作社的履约记录',
    contactPerson: '孙八',
    contactPhone: '13400006006'
  },
  {
    id: 7,
    name: 'XX 担保有限公司',
    institutionType: '担保公司',
    level: '合作',
    region: '华东 · 山东省',
    mainProducts: ['仓单质押增信', '订单融资担保'],
    applicableCustomerStages: ['上游生产型企业', '上游贸易型企业'],
    riskFocus: '对抵押物价值和变现能力较敏感，要求有足额仓单及核心企业回购/推荐意见',
    contactPerson: '周九',
    contactPhone: '13300007007'
  },
  {
    id: 8,
    name: 'XX 小额贷款公司',
    institutionType: '小贷公司',
    level: '尝试合作',
    region: '华南 · 广西壮族自治区',
    mainProducts: ['季节性备货周转贷'],
    applicableCustomerStages: ['下游贸易型企业'],
    riskFocus: '关注下游经销商的存货周转、销售回款账户闭环以及终端客户账期',
    contactPerson: '吴十',
    contactPhone: '13200008008'
  }
])

const loading = ref(false)
const total = ref(0)
const list = ref<FinancialInstitution[]>([])

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  institutionType: '',
  customerStage: ''
})

const queryFormRef = ref()

/** 本地过滤逻辑：后端完成后可替换为接口调用 */
const filterData = (): FinancialInstitution[] => {
  let data = allData.value

  if (queryParams.name) {
    const keyword = queryParams.name.trim()
    data = data.filter((item) => item.name.includes(keyword))
  }

  if (queryParams.institutionType) {
    data = data.filter((item) => item.institutionType === queryParams.institutionType)
  }

  if (queryParams.customerStage) {
    data = data.filter((item) => item.applicableCustomerStages.includes(queryParams.customerStage))
  }

  return data
}

/** 获取列表：目前基于前端 mock + 本地分页，后续可直接改为 await Api.getXXXPage(queryParams) */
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
    queryParams.name = ''
    queryParams.institutionType = ''
    queryParams.customerStage = ''
  }
  handleQuery()
}

/** 占位：后续接后端后可以实现创建、编辑、删除 */
// const handleCreate = () => {}
// const handleEdit = (row: FinancialInstitution) => {}
// const handleDelete = async (id: number) => {}

onMounted(() => {
  getList()
})
</script>
