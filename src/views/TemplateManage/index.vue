<template>
  <MainLayout>
    <div class="template-page page-fade">
      <div class="page-title">标书模板管理</div>

      <!-- 搜索 + 新增 -->
      <div class="search-box">
        <el-input
          v-model="searchKey"
          placeholder="请输入模板名称搜索"
          style="width: 260px"
          clearable
        />
        <el-button type="primary" @click="addTemplate">
          <i class="el-icon-plus"></i> 新增模板
        </el-button>
      </div>

      <!-- 模板列表 -->
      <el-table :data="tableData" border>
        <el-table-column label="序号" type="index" width="80" />
        <el-table-column prop="name" label="模板名称" />
        <el-table-column prop="type" label="标书类型" />
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <el-tag :type="scope.row.status === '启用' ? 'success' : 'danger'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220">
          <template #default="scope">
            <el-button type="primary" size="small" @click="useTemplate(scope.row)">
              使用模板
            </el-button>
            <el-button type="warning" size="small" @click="editTemplate(scope.row)">
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="delTemplate(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 新增模板弹窗 -->
      <el-dialog v-model="dialogVisible" title="新增标书模板" width="500px">
        <el-form label-width="80px">
          <el-form-item label="模板名称">
            <el-input v-model="form.name" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="标书类型">
            <el-select v-model="form.type" placeholder="请选择">
              <el-option label="工程类" value="工程类" />
              <el-option label="货物类" value="货物类" />
              <el-option label="服务类" value="服务类" />
            </el-select>
          </el-form-item>
          <el-form-item label="上传文件">
            <el-upload action="/upload">
              <el-button type="primary">点击上传Word模板</el-button>
            </el-upload>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveTemplate">确定保存</el-button>
        </template>
      </el-dialog>
    </div>
  </MainLayout>
</template>

<script setup>
import MainLayout from '../../layout/MainLayout.vue'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

// 搜索
const searchKey = ref('')

// 表格数据
const tableData = ref([
  { name: '建筑工程标准模板', type: '工程类', createTime: '2025-05-01', status: '启用' },
  { name: '设备采购通用模板', type: '货物类', createTime: '2025-05-05', status: '启用' },
  { name: '物业服务方案模板', type: '服务类', createTime: '2025-05-10', status: '禁用' },
  { name: '市政工程投标模板', type: '工程类', createTime: '2025-05-12', status: '启用' },
])

// 弹窗
const dialogVisible = ref(false)
const form = ref({
  name: '',
  type: '',
})

// 新增
const addTemplate = () => {
  dialogVisible.value = true
}

// 保存
const saveTemplate = () => {
  ElMessage.success('保存成功！')
  dialogVisible.value = false
}

// 使用
const useTemplate = (row) => {
  ElMessage.success('已选择模板：' + row.name)
}

// 编辑
const editTemplate = (row) => {
  ElMessage.info('编辑：' + row.name)
}

// 删除
const delTemplate = (row) => {
  ElMessage.warning('删除：' + row.name)
}
</script>

<style scoped>
.template-page {
  width: 100%;
}
.page-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 20px;
  color: #333;
}
.search-box {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}
</style>