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
      <el-form-item label="资产实力与抵押物" prop="assetStrength">
        <el-input v-model="formData.assetStrength" placeholder="请输入资产实力与抵押物" />
      </el-form-item>
      <el-form-item label="生产能力与稳定性" prop="productionCapacity">
        <el-input v-model="formData.productionCapacity" placeholder="请输入生产能力与稳定性" />
      </el-form-item>
      <el-form-item label="经营记录" prop="businessRecord">
        <el-input v-model="formData.businessRecord" placeholder="请输入经营记录" />
      </el-form-item>
      <el-form-item label="与核心企业的采购合同" prop="coreEnterpriseContract">
        <el-input v-model="formData.coreEnterpriseContract" placeholder="请输入与核心企业的采购合同" />
      </el-form-item>
      <el-form-item label="种植面积/产量历史数据" prop="cropAreaHistory">
        <el-input v-model="formData.cropAreaHistory" placeholder="请输入种植面积/产量历史数据" />
      </el-form-item>
      <el-form-item label="政府补贴/农业保险" prop="governmentSubsidy">
        <el-input v-model="formData.governmentSubsidy" placeholder="请输入政府补贴/农业保险" />
      </el-form-item>
      <el-form-item label="财务状况" prop="financialStatus">
        <el-radio-group v-model="formData.financialStatus">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { UpstreamProductionApi, UpstreamProduction } from '@/api/enterprises/upstreamproduction'

/** 上游客户 - 生产型企业 表单 */
defineOptions({ name: 'UpstreamProductionForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  enterpriseName: undefined,
  assetStrength: undefined,
  productionCapacity: undefined,
  businessRecord: undefined,
  coreEnterpriseContract: undefined,
  cropAreaHistory: undefined,
  governmentSubsidy: undefined,
  financialStatus: undefined,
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
      formData.value = await UpstreamProductionApi.getUpstreamProduction(id)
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
    const data = formData.value as unknown as UpstreamProduction
    if (formType.value === 'create') {
      await UpstreamProductionApi.createUpstreamProduction(data)
      message.success(t('common.createSuccess'))
    } else {
      await UpstreamProductionApi.updateUpstreamProduction(data)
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
    assetStrength: undefined,
    productionCapacity: undefined,
    businessRecord: undefined,
    coreEnterpriseContract: undefined,
    cropAreaHistory: undefined,
    governmentSubsidy: undefined,
    financialStatus: undefined,
  }
  formRef.value?.resetFields()
}
</script>