<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="下游客户ID（关联`downstream_trade_enterprises`表）" prop="enterpriseId">
        <el-input v-model="formData.enterpriseId" placeholder="请输入下游客户ID（关联`downstream_trade_enterprises`表）" />
      </el-form-item>
      <el-form-item label="销售日期" prop="saleDate">
        <el-date-picker
          v-model="formData.saleDate"
          type="date"
          value-format="x"
          placeholder="选择销售日期"
        />
      </el-form-item>
      <el-form-item label="产品名称" prop="productName">
        <el-input v-model="formData.productName" placeholder="请输入产品名称" />
      </el-form-item>
      <el-form-item label="销售数量" prop="quantity">
        <el-input v-model="formData.quantity" placeholder="请输入销售数量" />
      </el-form-item>
      <el-form-item label="销售价格" prop="salePrice">
        <el-input v-model="formData.salePrice" placeholder="请输入销售价格" />
      </el-form-item>
      <el-form-item label="销售总额" prop="totalSale">
        <el-input v-model="formData.totalSale" placeholder="请输入销售总额" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { DownstreamSalesRecordsApi, DownstreamSalesRecords } from '@/api/enterprises/downstreamsalesrecords'

/** 下游客户 - 销售记录 表单 */
defineOptions({ name: 'DownstreamSalesRecordsForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  enterpriseId: undefined,
  saleDate: undefined,
  productName: undefined,
  quantity: undefined,
  salePrice: undefined,
  totalSale: undefined,
})
const formRules = reactive({
  enterpriseId: [{ required: true, message: '下游客户ID（关联`downstream_trade_enterprises`表）不能为空', trigger: 'blur' }],
  saleDate: [{ required: true, message: '销售日期不能为空', trigger: 'blur' }],
  productName: [{ required: true, message: '产品名称不能为空', trigger: 'blur' }],
  quantity: [{ required: true, message: '销售数量不能为空', trigger: 'blur' }],
  salePrice: [{ required: true, message: '销售价格不能为空', trigger: 'blur' }],
  totalSale: [{ required: true, message: '销售总额不能为空', trigger: 'blur' }],
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await DownstreamSalesRecordsApi.getDownstreamSalesRecords(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as DownstreamSalesRecords
    if (formType.value === 'create') {
      await DownstreamSalesRecordsApi.createDownstreamSalesRecords(data)
      message.success(t('common.createSuccess'))
    } else {
      await DownstreamSalesRecordsApi.updateDownstreamSalesRecords(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    enterpriseId: undefined,
    saleDate: undefined,
    productName: undefined,
    quantity: undefined,
    salePrice: undefined,
    totalSale: undefined,
  }
  formRef.value?.resetFields()
}
</script>