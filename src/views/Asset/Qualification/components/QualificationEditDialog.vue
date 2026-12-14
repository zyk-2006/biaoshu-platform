<template>
  <el-dialog
    :model-value="visible"
    @update:model-value="val => emit('update:modelValue', val)"
    :title="dialogTitle"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-form
      v-if="qualificationType === 'company'"
      :model="companyForm"
      label-width="100px"
      :disabled="isView"
    >
      <el-form-item label="资质名称" required>
        <el-input v-model="companyForm.qualificationName" placeholder="请输入资质名称" />
      </el-form-item>
      <el-form-item label="资质类型" required>
        <el-select v-model="companyForm.qualificationType" placeholder="请选择" style="width: 100%">
          <el-option label="营业执照" value="营业执照" />
          <el-option label="资质证书" value="资质证书" />
          <el-option label="安全生产许可证" value="安全生产许可证" />
          <el-option label="ISO认证" value="ISO认证" />
          <el-option label="专利证书" value="专利证书" />
          <el-option label="业绩证明" value="业绩证明" />
          <el-option label="其他" value="其他" />
        </el-select>
      </el-form-item>
      <el-form-item label="证书编号">
        <el-input v-model="companyForm.certificateNo" placeholder="请输入证书编号" />
      </el-form-item>
      <el-form-item label="发证机构">
        <el-input v-model="companyForm.issueOrg" placeholder="请输入发证机构" />
      </el-form-item>
      <el-form-item label="发证日期">
        <el-date-picker v-model="companyForm.issueDate" type="date" placeholder="选择日期" style="width: 100%" />
      </el-form-item>
      <el-form-item label="有效期至">
        <el-date-picker v-model="companyForm.validUntil" type="date" placeholder="选择日期（留空为长期有效）" style="width: 100%" />
      </el-form-item>
      <el-form-item label="提前预警天数">
        <el-input-number v-model="companyForm.alertDays" :min="1" :max="365" style="width: 100%" />
      </el-form-item>
      <el-form-item label="附件">
        <el-upload
          v-if="!isView"
          action="#"
          :auto-upload="false"
          :on-change="handleFileChange"
          :limit="1"
        >
          <el-button type="primary">选择文件</el-button>
        </el-upload>
        <div v-if="companyForm.attachmentUrl" class="attachment-link">
          <el-link type="primary" :href="companyForm.attachmentUrl" target="_blank">查看附件</el-link>
        </div>
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="companyForm.remark" type="textarea" :rows="3" placeholder="请输入备注" />
      </el-form-item>
    </el-form>

    <el-form
      v-else
      :model="personnelForm"
      label-width="100px"
      :disabled="isView"
    >
      <el-form-item label="人员姓名" required>
        <el-input v-model="personnelForm.personName" placeholder="请输入人员姓名" />
      </el-form-item>
      <el-form-item label="身份证号">
        <el-input v-model="personnelForm.idCard" placeholder="请输入身份证号" />
      </el-form-item>
      <el-form-item label="资质类型" required>
        <el-select v-model="personnelForm.qualificationType" placeholder="请选择" style="width: 100%">
          <el-option label="执业资格证书" value="执业资格证书" />
          <el-option label="职称证书" value="职称证书" />
          <el-option label="培训证书" value="培训证书" />
          <el-option label="其他" value="其他" />
        </el-select>
      </el-form-item>
      <el-form-item label="证书编号">
        <el-input v-model="personnelForm.certificateNo" placeholder="请输入证书编号" />
      </el-form-item>
      <el-form-item label="专业等级">
        <el-input v-model="personnelForm.professionalLevel" placeholder="请输入专业等级" />
      </el-form-item>
      <el-form-item label="发证机构">
        <el-input v-model="personnelForm.issueOrg" placeholder="请输入发证机构" />
      </el-form-item>
      <el-form-item label="发证日期">
        <el-date-picker v-model="personnelForm.issueDate" type="date" placeholder="选择日期" style="width: 100%" />
      </el-form-item>
      <el-form-item label="有效期至">
        <el-date-picker v-model="personnelForm.validUntil" type="date" placeholder="选择日期（留空为长期有效）" style="width: 100%" />
      </el-form-item>
      <el-form-item label="提前预警天数">
        <el-input-number v-model="personnelForm.alertDays" :min="1" :max="365" style="width: 100%" />
      </el-form-item>
      <el-form-item label="附件">
        <el-upload
          v-if="!isView"
          action="#"
          :auto-upload="false"
          :on-change="handleFileChange"
          :limit="1"
        >
          <el-button type="primary">选择文件</el-button>
        </el-upload>
        <div v-if="personnelForm.attachmentUrl" class="attachment-link">
          <el-link type="primary" :href="personnelForm.attachmentUrl" target="_blank">查看附件</el-link>
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button v-if="!isView" type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import {
  createCompanyQualification,
  updateCompanyQualification,
  createPersonnelQualification,
  updatePersonnelQualification
} from '@/api/qualification.js'

const props = defineProps({
  modelValue: Boolean,
  type: String,
  qualificationType: String,
  data: Object
})

const emit = defineEmits(['update:modelValue', 'success'])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const dialogTitle = computed(() => {
  if (props.type === 'view') return '查看资质'
  return props.type === 'add' ? '新增资质' : '编辑资质'
})

const isView = computed(() => props.type === 'view')

const companyForm = ref({
  qualificationName: '',
  qualificationType: '',
  certificateNo: '',
  issueOrg: '',
  issueDate: null,
  validUntil: null,
  alertDays: 30,
  attachmentUrl: '',
  remark: ''
})

const personnelForm = ref({
  personName: '',
  idCard: '',
  qualificationType: '',
  certificateNo: '',
  professionalLevel: '',
  issueOrg: '',
  issueDate: null,
  validUntil: null,
  alertDays: 30,
  attachmentUrl: ''
})

const selectedFile = ref(null)
const submitting = ref(false)

const resetForm = () => {
  companyForm.value = {
    qualificationName: '',
    qualificationType: '',
    certificateNo: '',
    issueOrg: '',
    issueDate: null,
    validUntil: null,
    alertDays: 30,
    attachmentUrl: '',
    remark: ''
  }
  personnelForm.value = {
    personName: '',
    idCard: '',
    qualificationType: '',
    certificateNo: '',
    professionalLevel: '',
    issueOrg: '',
    issueDate: null,
    validUntil: null,
    alertDays: 30,
    attachmentUrl: ''
  }
  selectedFile.value = null
}

watch(() => props.data, (val) => {
  if (val) {
    if (props.qualificationType === 'company') {
      companyForm.value = { ...val }
    } else {
      personnelForm.value = { ...val }
    }
  } else {
    resetForm()
  }
}, { immediate: true })



const handleFileChange = (file) => {
  selectedFile.value = file.raw
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    let res
    if (props.qualificationType === 'company') {
      const data = { ...companyForm.value }
      if (props.type === 'add') {
        res = await createCompanyQualification(data, selectedFile.value)
      } else {
        res = await updateCompanyQualification(props.data.id, data, selectedFile.value)
      }
    } else {
      const data = { ...personnelForm.value }
      if (props.type === 'add') {
        res = await createPersonnelQualification(data, selectedFile.value)
      } else {
        res = await updatePersonnelQualification(props.data.id, data, selectedFile.value)
      }
    }
    
    if (res.code === 200) {
      ElMessage.success('保存成功')
      visible.value = false
      emit('success')
      resetForm()
    } else {
      throw new Error(res.message || '保存失败')
    }
  } catch (error) {
    console.error('保存资质失败:', error)
    ElMessage.error('保存失败：' + (error.message || '请稍后重试'))
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.attachment-link {
  margin-top: 8px;
}
</style>
