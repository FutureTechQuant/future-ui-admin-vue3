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
      <el-form-item label="贸易背景与合同真实性" prop="tradeBackground">
        <el-input v-model="formData.tradeBackground" placeholder="请输入贸易背景与合同真实性" />
      </el-form-item>
      <el-form-item label="货权与物流管控" prop="logisticsManagement">
        <el-input v-model="formData.logisticsManagement" placeholder="请输入货权与物流管控" />
      </el-form-item>
      <el-form-item label="财务状况" prop="financialStatus">
        <el-radio-group v-model="formData.financialStatus">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="与核心企业的年交易额" prop="coreEnterpriseAnnualTradeVolume">
        <el-input v-model="formData.coreEnterpriseAnnualTradeVolume" placeholder="请输入与核心企业的年交易额" />
      </el-form-item>
      <el-form-item label="渠道稳定性" prop="channelStability">
        <el-input v-model="formData.channelStability" placeholder="请输入渠道稳定性" />
      </el-form-item>
      <el-form-item label="企业信用评级" prop="enterpriseCreditRating">
        <el-input v-model="formData.enterpriseCreditRating" placeholder="请输入企业信用评级" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { UpstreamTradeApi, UpstreamTrade } from '@/api/enterprises/upstreamtrade'

/** 上游客户 - 贸易型企业 表单 */
defineOptions({ name: 'UpstreamTradeForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  enterpriseName: undefined,
  tradeBackground: undefined,
  logisticsManagement: undefined,
  financialStatus: undefined,
  coreEnterpriseAnnualTradeVolume: undefined,
  channelStability: undefined,
  enterpriseCreditRating: undefined,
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
      formData.value = await UpstreamTradeApi.getUpstreamTrade(id)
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
    const data = formData.value as unknown as UpstreamTrade
    if (formType.value === 'create') {
      await UpstreamTradeApi.createUpstreamTrade(data)
      message.success(t('common.createSuccess'))
    } else {
      await UpstreamTradeApi.updateUpstreamTrade(data)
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
    tradeBackground: undefined,
    logisticsManagement: undefined,
    financialStatus: undefined,
    coreEnterpriseAnnualTradeVolume: undefined,
    channelStability: undefined,
    enterpriseCreditRating: undefined,
  }
  formRef.value?.resetFields()
}
</script>