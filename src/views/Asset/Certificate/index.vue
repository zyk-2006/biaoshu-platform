<<template>
  <div class="certificate-page">
    <div class="page-header-bar">
      <h2>证书管理</h2>
      <p>管理人员资格证书，确保人员配置合规</p>
    </div>

    <div class="toolbar">
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增证书</el-button>
      <el-input
        v-model="searchKey"
        placeholder="搜索证书名称或持证人"
        clearable
        style="width: 260px"
        :prefix-icon="Search"
      />
    </div>

    <el-table :data="filteredList" stripe class="data-table">
      <el-table-column prop="name" label="证书名称" min-width="180" />
      <el-table-column prop="holder" label="持证人" width="120" />
      <el-table-column prop="number" label="证书编号" width="160" />
      <el-table-column prop="issueDate" label="发证日期" width="120" />
      <el-table-column prop="expireDate" label="有效期至" width="120">
        <template #default="{ row }">
          <span :class="{ 'text-danger': isExpired(row.expireDate), 'text-warning': isNearExpire(row.expireDate) }">
            {{ row.expireDate }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === '有效' ? 'success' : row.status === '即将过期' ? 'warning' : 'danger'">
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button text type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
          <el-button text type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'

const searchKey = ref('')

const list = ref([
  { id: 1, name: '一级建造师（机电工程）', holder: '张三', number: '京1112019202101234', issueDate: '2019-09-20', expireDate: '2025-09-19', status: '有效' },
  { id: 2, name: '注册电气工程师', holder: '李四', number: 'DG1112019202105678', issueDate: '2020-05-15', expireDate: '2026-05-14', status: '有效' },
  { id: 3, name: '安全生产考核合格证', holder: '王五', number: 'AQB1112019202109012', issueDate: '2021-03-10', expireDate: '2024-03-09', status: '即将过期' }
])

const filteredList = computed(() => {
  if (!searchKey.value) return list.value
  return list.value.filter(i => i.name.includes(searchKey.value) || i.holder.includes(searchKey.value))
})

const isExpired = (date) => {
  return new Date(date) < new Date()
}

const isNearExpire = (date) => {
  const days = Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24))
  return days > 0 && days <= 90
}

const handleAdd = () => {
  ElMessage.info('打开新增证书弹窗')
}

const handleEdit = (row) => {
  ElMessage.info(`编辑：${row.name}`)
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除「${row.name}」？`, '提示', {
    type: 'warning'
  }).then(() => {
    list.value = list.value.filter(i => i.id !== row.id)
    ElMessage.success('删除成功')
  })
}
</script>

<style scoped>
.certificate-page {
  width: 100%;
}

.page-header-bar {
  margin-bottom: 24px;
}

.page-header-bar h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1d2129;
  margin: 0 0 8px;
}

.page-header-bar p {
  font-size: 14px;
  color: #86909c;
  margin: 0;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.data-table {
  background: #fff;
  border-radius: 12px;
}

.text-danger {
  color: #f53f3f;
  font-weight: 500;
}

.text-warning {
  color: #ff7d00;
  font-weight: 500;
}
</style>