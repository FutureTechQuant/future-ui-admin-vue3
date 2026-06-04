<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="企业名称" prop="enterpriseName">
        <el-input v-model="formData.enterpriseName" placeholder="请输入企业名称" />
      </el-form-item>
      <el-form-item label="销售能力与市场网络" prop="salesAbility">
        <el-input v-model="formData.salesAbility" placeholder="请输入销售能力与市场网络" />
      </el-form-item>
      <el-form-item label="与核心企业的交易紧密度" prop="transactionHistory">
        <el-input v-model="formData.transactionHistory" placeholder="请输入与核心企业的交易紧密度" />
      </el-form-item>
      <el-form-item label="存货与回款管理" prop="inventoryManagement">
        <el-input v-model="formData.inventoryManagement" placeholder="请输入存货与回款管理" />
      </el-form-item>
      <el-form-item label="分销/经销协议" prop="distributionAgreement">
        <el-input v-model="formData.distributionAgreement" placeholder="请输入分销/经销协议" />
      </el-form-item>
      <el-form-item label="历史销售数据" prop="salesData">
        <el-input v-model="formData.salesData" placeholder="请输入历史销售数据" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { DownstreamTradeApi, DownstreamTrade } from '@/api/enterprises/downstreamtrade'

/** 下游客户 - 生产型企业 表单 */
defineOptions({ name: 'DownstreamTradeForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  enterpriseName: undefined,
  salesAbility: undefined,
  transactionHistory: undefined,
  inventoryManagement: undefined,
  distributionAgreement: undefined,
  salesData: undefined,
})
const formRules = reactive({
  enterpriseName: [{ required: true, message: '企业名称不能为空', trigger: 'blur' }],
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
      formData.value = await DownstreamTradeApi.getDownstreamTrade(id)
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
    const data = formData.value as unknown as DownstreamTrade
    if (formType.value === 'create') {
      await DownstreamTradeApi.createDownstreamTrade(data)
      message.success(t('common.createSuccess'))
    } else {
      await DownstreamTradeApi.updateDownstreamTrade(data)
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
    enterpriseName: undefined,
    salesAbility: undefined,
    transactionHistory: undefined,
    inventoryManagement: undefined,
    distributionAgreement: undefined,
    salesData: undefined,
  }
  formRef.value?.resetFields()
}
</script>