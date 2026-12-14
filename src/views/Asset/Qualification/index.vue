<template>
  <div class="qualification-page">
    <div class="page-header">
      <h2>资质管理</h2>
      <el-button type="primary" v-auth="'qualification:create'" @click="handleAdd">新增资质</el-button>
    </div>

    <el-tabs v-model="activeTab" class="qualification-tabs">
      <el-tab-pane label="企业资质" name="company">
        <div class="filter-bar">
          <el-select v-model="companyFilter.type" placeholder="资质类型" clearable @change="loadCompanyList">
            <el-option label="营业执照" value="营业执照" />
            <el-option label="资质证书" value="资质证书" />
            <el-option label="安全生产许可证" value="安全生产许可证" />
            <el-option label="ISO认证" value="ISO认证" />
            <el-option label="专利证书" value="专利证书" />
            <el-option label="业绩证明" value="业绩证明" />
            <el-option label="其他" value="其他" />
          </el-select>
          <el-select v-model="companyFilter.status" placeholder="状态" clearable @change="loadCompanyList">
            <el-option label="有效" value="valid" />
            <el-option label="即将过期" value="expiring" />
            <el-option label="已过期" value="expired" />
          </el-select>
          <el-input v-model="companyFilter.keyword" placeholder="搜索资质名称/证书编号" clearable @input="loadCompanyList" />
        </div>

        <el-table :data="companyList" v-loading="loading">
          <el-table-column prop="qualificationName" label="资质名称" min-width="150" />
          <el-table-column prop="qualificationType" label="资质类型" width="120" />
          <el-table-column prop="certificateNo" label="证书编号" width="150" />
          <el-table-column prop="issueOrg" label="发证机构" width="150" />
          <el-table-column prop="validUntil" label="有效期至" width="120">
            <template #default="{ row }">
              {{ row.validUntil || '长期有效' }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="statusType(row.status)">{{ statusText(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="handleView(row, 'company')">查看</el-button>
              <el-button link type="primary" v-auth-disabled="'qualification:update'" @click="handleEdit(row, 'company')">编辑</el-button>
              <el-button link type="danger" v-auth="'qualification:delete'" @click="handleDelete(row, 'company')">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="人员资质" name="personnel">
        <div class="filter-bar">
          <el-select v-model="personnelFilter.type" placeholder="资质类型" clearable @change="loadPersonnelList">
            <el-option label="执业资格证书" value="执业资格证书" />
            <el-option label="职称证书" value="职称证书" />
            <el-option label="培训证书" value="培训证书" />
            <el-option label="其他" value="其他" />
          </el-select>
          <el-select v-model="personnelFilter.status" placeholder="状态" clearable @change="loadPersonnelList">
            <el-option label="有效" value="valid" />
            <el-option label="即将过期" value="expiring" />
            <el-option label="已过期" value="expired" />
          </el-select>
          <el-input v-model="personnelFilter.keyword" placeholder="搜索人员姓名/证书编号" clearable @input="loadPersonnelList" />
        </div>

        <el-table :data="personnelList" v-loading="loading">
          <el-table-column prop="personName" label="人员姓名" min-width="100" />
          <el-table-column prop="idCard" label="身份证号" width="150" />
          <el-table-column prop="qualificationType" label="资质类型" width="120" />
          <el-table-column prop="certificateNo" label="证书编号" width="150" />
          <el-table-column prop="professionalLevel" label="专业等级" width="100" />
          <el-table-column prop="validUntil" label="有效期至" width="120">
            <template #default="{ row }">
              {{ row.validUntil || '长期有效' }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="statusType(row.status)">{{ statusText(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="handleView(row, 'personnel')">查看</el-button>
              <el-button link type="primary" v-auth-disabled="'qualification:update'" @click="handleEdit(row, 'personnel')">编辑</el-button>
              <el-button link type="danger" v-auth="'qualification:delete'" @click="handleDelete(row, 'personnel')">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <!-- 新增/编辑对话框 -->
    <QualificationEditDialog
      v-model="editDialogVisible"
      :type="editType"
      :qualification-type="activeTab"
      :data="editData"
      @success="handleSuccess"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  listCompanyQualifications,
  listCompanyQualificationsByType,
  listCompanyQualificationsByStatus,
  deleteCompanyQualification,
  listPersonnelQualifications,
  listPersonnelQualificationsByType,
  listPersonnelQualificationsByStatus,
  deletePersonnelQualification
} from '@/api/qualification.js'
import QualificationEditDialog from './components/QualificationEditDialog.vue'

const activeTab = ref('company')
const loading = ref(false)
const companyList = ref([])
const personnelList = ref([])
const companyFilter = ref({ type: '', status: '', keyword: '' })
const personnelFilter = ref({ type: '', status: '', keyword: '' })

const editDialogVisible = ref(false)
const editType = ref('add')
const editData = ref(null)

const loadCompanyList = async () => {
  loading.value = true
  try {
    let res
    if (companyFilter.value.type) {
      res = await listCompanyQualificationsByType(companyFilter.value.type)
    } else if (companyFilter.value.status) {
      res = await listCompanyQualificationsByStatus(companyFilter.value.status)
    } else {
      res = await listCompanyQualifications()
    }
    if (res.code === 200) {
      let list = res.data || []
      if (companyFilter.value.keyword) {
        const kw = companyFilter.value.keyword.toLowerCase()
        list = list.filter(item => 
          (item.qualificationName && item.qualificationName.toLowerCase().includes(kw)) ||
          (item.certificateNo && item.certificateNo.toLowerCase().includes(kw))
        )
      }
      companyList.value = list
    }
  } catch (error) {
    console.error('加载企业资质失败:', error)
  } finally {
    loading.value = false
  }
}

const loadPersonnelList = async () => {
  loading.value = true
  try {
    let res
    if (personnelFilter.value.type) {
      res = await listPersonnelQualificationsByType(personnelFilter.value.type)
    } else if (personnelFilter.value.status) {
      res = await listPersonnelQualificationsByStatus(personnelFilter.value.status)
    } else {
      res = await listPersonnelQualifications()
    }
    if (res.code === 200) {
      let list = res.data || []
      if (personnelFilter.value.keyword) {
        const kw = personnelFilter.value.keyword.toLowerCase()
        list = list.filter(item => 
          (item.personName && item.personName.toLowerCase().includes(kw)) ||
          (item.certificateNo && item.certificateNo.toLowerCase().includes(kw))
        )
      }
      personnelList.value = list
    }
  } catch (error) {
    console.error('加载人员资质失败:', error)
  } finally {
    loading.value = false
  }
}

const statusType = (status) => {
  const map = { valid: 'success', expiring: 'warning', expired: 'danger' }
  return map[status] || 'info'
}

const statusText = (status) => {
  const map = { valid: '有效', expiring: '即将过期', expired: '已过期' }
  return map[status] || status
}

const handleAdd = () => {
  editType.value = 'add'
  editData.value = null
  editDialogVisible.value = true
}

const handleEdit = (row, type) => {
  editType.value = 'edit'
  editData.value = { ...row, _qualificationType: type }
  editDialogVisible.value = true
}

const handleView = (row, type) => {
  editType.value = 'view'
  editData.value = { ...row, _qualificationType: type }
  editDialogVisible.value = true
}

const handleDelete = async (row, type) => {
  try {
    await ElMessageBox.confirm('确认删除该资质？', '提示', { type: 'warning' })
    if (type === 'company') {
      await deleteCompanyQualification(row.id)
    } else {
      await deletePersonnelQualification(row.id)
    }
    ElMessage.success('删除成功')
    type === 'company' ? loadCompanyList() : loadPersonnelList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

const handleSuccess = () => {
  activeTab.value === 'company' ? loadCompanyList() : loadPersonnelList()
}

onMounted(() => {
  loadCompanyList()
  loadPersonnelList()
})
</script>

<style scoped lang="scss">
.qualification-page {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
    }
  }

  .filter-bar {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;

    .el-select {
      width: 150px;
    }

    .el-input {
      width: 250px;
    }
  }

  .qualification-tabs {
    .el-table {
      margin-top: 8px;
    }
  }
}
</style>