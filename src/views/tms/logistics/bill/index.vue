<!-- ERP 提单列表 -->
<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :model="queryParams"
      :inline="true"
      label-width="80px"
      class="-mb-15px"
    >
      <el-form-item label="提单号" prop="blNo">
        <el-input
          v-model="queryParams.blNo"
          placeholder="请输入提单号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="物流单号" prop="logisticsNo">
        <el-input
          v-model="queryParams.logisticsNo"
          placeholder="物流单号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="承运人" prop="carrierName">
        <el-input
          v-model="queryParams.carrierName"
          placeholder="承运人"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="卸货港" prop="portOfDischarge">
        <el-input
          v-model="queryParams.portOfDischarge"
          placeholder="卸货港"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-180px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ERP_BILL_LADING_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="签发日期" prop="issueDate">
        <el-date-picker
          v-model="queryParams.issueDate"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-330px"
        />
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
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['erp:bill-of-lading:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" />
          新增
        </el-button>
        <el-button
          type="success"
          plain
          :loading="exportLoading"
          @click="handleExport"
          v-hasPermi="['erp:bill-of-lading:export']"
        >
          <Icon icon="ep:download" class="mr-5px" />
          导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="提单号" prop="blNo" align="center" width="160" />
      <el-table-column label="物流单号" prop="logisticsNo" align="center" width="140" />
      <el-table-column label="承运人" prop="carrierName" align="center" />
      <el-table-column label="船名" prop="vesselName" align="center" />
      <el-table-column label="航次" prop="voyageNo" align="center" />
      <el-table-column label="装货港" prop="portOfLoading" align="center" />
      <el-table-column label="卸货港" prop="portOfDischarge" align="center" />
      <el-table-column
        label="ETA"
        prop="eta"
        align="center"
        width="160"
        :formatter="dateFormatter"
      />
      <el-table-column label="签发日期" prop="issueDate" align="center" width="120" />
      <el-table-column label="件数" prop="totalCount" align="center" width="90" />
      <el-table-column label="毛重(吨)" prop="totalWeight" align="center" width="110" />
      <el-table-column label="状态" prop="status" align="center" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ERP_BILL_LADING_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        prop="createTime"
        align="center"
        width="165"
        :formatter="dateFormatter"
      />
      <el-table-column label="操作" align="center" width="150">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:bill-of-lading:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:bill-of-lading:delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <BillOfLadingForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { BillOfLadingApi, BillOfLadingVO, BillOfLadingPageReqVO } from '@/api/erp/logistics/bill'
import BillOfLadingForm from './BillOfLadingForm.vue'

defineOptions({ name: 'ErpBillOfLading' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<BillOfLadingVO[]>([])
const total = ref(0)

const queryParams = reactive<BillOfLadingPageReqVO & { issueDate?: string[] | undefined }>({
  pageNo: 1,
  pageSize: 10,
  blNo: undefined,
  logisticsNo: undefined,
  carrierName: undefined,
  portOfDischarge: undefined,
  status: undefined,
  beginIssueDate: undefined,
  endIssueDate: undefined,
  issueDate: undefined
})

const queryFormRef = ref()
const exportLoading = ref(false)

const getList = async () => {
  loading.value = true
  try {
    const params: any = { ...queryParams }
    if (Array.isArray(queryParams.issueDate) && queryParams.issueDate.length === 2) {
      params.beginIssueDate = queryParams.issueDate[0]
      params.endIssueDate = queryParams.issueDate[1]
    } else {
      params.beginIssueDate = undefined
      params.endIssueDate = undefined
    }
    delete params.issueDate

    const data = await BillOfLadingApi.getBillOfLadingPage(params)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  queryParams.issueDate = undefined
  handleQuery()
}

const formRef = ref<InstanceType<typeof BillOfLadingForm>>()
const openForm = (type: 'create' | 'update', id?: number) => {
  formRef.value?.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await BillOfLadingApi.deleteBillOfLading(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch (e) {}
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true

    const params: any = { ...queryParams }
    if (Array.isArray(queryParams.issueDate) && queryParams.issueDate.length === 2) {
      params.beginIssueDate = queryParams.issueDate[0]
      params.endIssueDate = queryParams.issueDate[1]
    } else {
      params.beginIssueDate = undefined
      params.endIssueDate = undefined
    }
    delete params.issueDate

    const data = await BillOfLadingApi.exportBillOfLading(params)
    download.excel(data, '提单.xls')
  } catch (e) {
  } finally {
    exportLoading.value = false
  }
}

onMounted(async () => {
  await getList()
})
</script>
