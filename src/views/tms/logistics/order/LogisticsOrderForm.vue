<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="物流单号" prop="no">
        <el-input v-model="formData.no" placeholder="系统可自动生成，也可手填" />
      </el-form-item>

      <el-form-item label="业务类型" prop="bizType">
        <el-radio-group v-model="formData.bizType">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.ERP_LOGISTICS_BIZ_TYPE)"
            :key="dict.value"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="关联单号" prop="bizNo">
        <el-input v-model="formData.bizNo" placeholder="采购入库单号/销售出库单号等" />
      </el-form-item>

      <el-form-item label="承运商" prop="carrierName">
        <el-input v-model="formData.carrierName" placeholder="承运公司名称" />
      </el-form-item>

      <el-form-item label="运输方式" prop="transportMode">
        <el-radio-group v-model="formData.transportMode">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.ERP_LOGISTICS_TRANSPORT_MODE)"
            :key="dict.value"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="车牌/柜号" prop="vehicleNo">
        <el-input v-model="formData.vehicleNo" placeholder="车牌号/柜号" />
      </el-form-item>

      <el-form-item label="船名" prop="shipName">
        <el-input v-model="formData.shipName" placeholder="海运填写，其他可留空" />
      </el-form-item>

      <el-form-item label="发货地" prop="fromAddress">
        <el-input v-model="formData.fromAddress" placeholder="发货地址 / 仓库" />
      </el-form-item>

      <el-form-item label="收货地" prop="toAddress">
        <el-input v-model="formData.toAddress" placeholder="收货地址 / 仓库" />
      </el-form-item>

      <el-form-item label="计划发车时间" prop="planDepartTime">
        <el-date-picker
          v-model="formData.planDepartTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="请选择计划发车时间"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="计划到达时间" prop="planArriveTime">
        <el-date-picker
          v-model="formData.planArriveTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="请选择计划到达时间"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="运费" prop="freightPrice">
        <el-input v-model="formData.freightPrice" placeholder="运费，元" />
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.ERP_LOGISTICS_STATUS)"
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
          placeholder="可记录异常、签收信息等"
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
import { LogisticsOrderApi, LogisticsOrderVO } from '@/api/erp/logistics/order'

/** ERP 物流单 表单 */
defineOptions({ name: 'LogisticsOrderForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref<'create' | 'update'>('create')

const formData = ref<LogisticsOrderVO>({
  id: undefined,
  no: undefined,
  bizType: undefined,
  bizNo: undefined,
  carrierName: undefined,
  transportMode: undefined,
  vehicleNo: undefined,
  shipName: undefined,
  fromAddress: undefined,
  toAddress: undefined,
  planDepartTime: undefined,
  planArriveTime: undefined,
  freightPrice: undefined,
  status: undefined,
  remark: undefined
})

const formRules = reactive({
  no: [{ required: true, message: '物流单号不能为空', trigger: 'blur' }],
  bizType: [{ required: true, message: '业务类型不能为空', trigger: 'change' }],
  carrierName: [{ required: true, message: '承运商不能为空', trigger: 'blur' }],
  transportMode: [{ required: true, message: '运输方式不能为空', trigger: 'change' }],
  fromAddress: [{ required: true, message: '发货地不能为空', trigger: 'blur' }],
  toAddress: [{ required: true, message: '收货地不能为空', trigger: 'blur' }],
  planDepartTime: [{ required: true, message: '计划发车时间不能为空', trigger: 'change' }]
})

const formRef = ref()

/** 打开弹窗 */
const open = async (type: 'create' | 'update', id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()

  if (id) {
    formLoading.value = true
    try {
      formData.value = await LogisticsOrderApi.getLogisticsOrder(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])

/** 提交表单 */
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as LogisticsOrderVO
    if (formType.value === 'create') {
      await LogisticsOrderApi.createLogisticsOrder(data)
      message.success(t('common.createSuccess'))
    } else {
      await LogisticsOrderApi.updateLogisticsOrder(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    no: undefined,
    bizType: undefined,
    bizNo: undefined,
    carrierName: undefined,
    transportMode: undefined,
    vehicleNo: undefined,
    shipName: undefined,
    fromAddress: undefined,
    toAddress: undefined,
    planDepartTime: undefined,
    planArriveTime: undefined,
    freightPrice: undefined,
    status: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
