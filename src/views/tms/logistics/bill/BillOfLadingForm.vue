<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="提单号" prop="blNo">
        <el-input v-model="formData.blNo" placeholder="请输入提单号" />
      </el-form-item>

      <el-form-item label="物流单号" prop="logisticsNo">
        <el-input v-model="formData.logisticsNo" placeholder="对应物流单号" />
      </el-form-item>

      <el-form-item label="承运人" prop="carrierName">
        <el-input v-model="formData.carrierName" placeholder="船公司 / 承运人" />
      </el-form-item>

      <el-form-item label="船名" prop="vesselName">
        <el-input v-model="formData.vesselName" placeholder="Vessel Name" />
      </el-form-item>

      <el-form-item label="航次" prop="voyageNo">
        <el-input v-model="formData.voyageNo" placeholder="Voyage No." />
      </el-form-item>

      <el-form-item label="装货港" prop="portOfLoading">
        <el-input v-model="formData.portOfLoading" placeholder="Port of Loading" />
      </el-form-item>

      <el-form-item label="卸货港" prop="portOfDischarge">
        <el-input v-model="formData.portOfDischarge" placeholder="Port of Discharge" />
      </el-form-item>

      <el-form-item label="预计到港" prop="eta">
        <el-date-picker
          v-model="formData.eta"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="ETA"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="签发日期" prop="issueDate">
        <el-date-picker
          v-model="formData.issueDate"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="Issue Date"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="件数" prop="totalCount">
        <el-input v-model="formData.totalCount" placeholder="总件数" />
      </el-form-item>

      <el-form-item label="毛重(吨)" prop="totalWeight">
        <el-input v-model="formData.totalWeight" placeholder="总重量（吨）" />
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.ERP_BILL_LADING_STATUS)"
            :key="dict.value"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :rows="3"
          placeholder="可记录背书、质押、放货等信息"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button type="primary" :disabled="formLoading" @click="submitForm"> 确 定 </el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { BillOfLadingApi, BillOfLadingVO } from '@/api/erp/logistics/bill'

defineOptions({ name: 'BillOfLadingForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref<'create' | 'update'>('create')

const formData = ref<BillOfLadingVO>({
  id: undefined,
  blNo: undefined,
  logisticsNo: undefined,
  carrierName: undefined,
  vesselName: undefined,
  voyageNo: undefined,
  portOfLoading: undefined,
  portOfDischarge: undefined,
  eta: undefined,
  issueDate: undefined,
  totalCount: undefined,
  totalWeight: undefined,
  status: undefined,
  remark: undefined
})

const formRules = reactive({
  blNo: [{ required: true, message: '提单号不能为空', trigger: 'blur' }],
  logisticsNo: [{ required: true, message: '物流单号不能为空', trigger: 'blur' }],
  carrierName: [{ required: true, message: '承运人不能为空', trigger: 'blur' }],
  portOfLoading: [{ required: true, message: '装货港不能为空', trigger: 'blur' }],
  portOfDischarge: [{ required: true, message: '卸货港不能为空', trigger: 'blur' }],
  issueDate: [{ required: true, message: '签发日期不能为空', trigger: 'change' }]
})

const formRef = ref()

const open = async (type: 'create' | 'update', id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await BillOfLadingApi.getBillOfLading(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as BillOfLadingVO
    if (formType.value === 'create') {
      await BillOfLadingApi.createBillOfLading(data)
      message.success(t('common.createSuccess'))
    } else {
      await BillOfLadingApi.updateBillOfLading(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  formData.value = {
    id: undefined,
    blNo: undefined,
    logisticsNo: undefined,
    carrierName: undefined,
    vesselName: undefined,
    voyageNo: undefined,
    portOfLoading: undefined,
    portOfDischarge: undefined,
    eta: undefined,
    issueDate: undefined,
    totalCount: undefined,
    totalWeight: undefined,
    status: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
