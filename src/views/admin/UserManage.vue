<template>
  <el-card>
    <template #header>
      <div>
        <span>用户管理</span>
      </div>
    </template>

    <!-- 搜索 + 筛选 -->
    <el-form :inline="true" :model="searchForm" style="margin-bottom: 15px;">
      <el-form-item label="账号">
        <el-input v-model="searchForm.username" placeholder="搜索账号" clearable size="small" style="width: 180px;" />
      </el-form-item>
      <el-form-item label="角色">
        <el-select v-model="searchForm.role" placeholder="全部" clearable size="small" style="width: 130px;">
          <el-option label="管理员" value="admin" />
          <el-option label="普通用户" value="customer" />
          <el-option label="维修员" value="technician" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="searchForm.status" placeholder="全部" clearable size="small" style="width: 130px;">
          <el-option label="正常" value="normal" />
          <el-option label="待审核" value="pending" />
          <el-option label="已禁用" value="disabled" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" size="small" @click="fetchUserList">查询</el-button>
        <el-button size="small" @click="resetSearch">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 用户表格 -->
    <el-table :data="userList" border stripe v-loading="loading" style="width: 100%;">
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="username" label="账号" width="130" />
      <el-table-column prop="real_name" label="姓名" width="100" />
      <el-table-column prop="phone" label="手机号" width="140" />
      <el-table-column prop="email" label="邮箱" min-width="160" show-overflow-tooltip />
      <el-table-column label="角色" width="130" align="center">
        <template #default="{ row }">
          <el-select v-model="row.role" size="small" style="width: 110px;"
                     @change="val => handleRoleChange(row, val)">
            <el-option label="管理员" value="admin" />
            <el-option label="普通用户" value="customer" />
            <el-option label="维修员" value="technician" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="90" align="center">
        <template #default="{ row }">
          <el-tag v-if="row.status === 'normal'" type="success" size="small">正常</el-tag>
          <el-tag v-else-if="row.status === 'pending'" type="warning" size="small">待审核</el-tag>
          <el-tag v-else type="info" size="small">已禁用</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" align="center">
        <template #default="{ row }">
          <el-button v-if="row.status === 'pending'" type="success" size="small"
                     @click="approveUser(row)">审核通过</el-button>
          <el-button v-if="row.status === 'normal'" type="warning" size="small"
                     @click="disableUser(row)">禁用</el-button>
          <el-button v-if="row.status === 'disabled'" type="primary" size="small"
                     @click="enableUser(row)">启用</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      style="margin-top: 15px; justify-content: flex-end;"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[5, 10, 20]"
      layout="total, sizes, prev, pager, next"
      :total="total"
      @size-change="fetchUserList"
      @current-change="fetchUserList"
    />
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUserList, updateUserRole } from '@/api/user'

const loading = ref(false)
const userList = ref([])
const currentPage = ref(1)
const pageSize = ref(5)
const total = ref(0)

const searchForm = reactive({
  username: '',
  role: '',
  status: ''
})

onMounted(() => {
  fetchUserList()
})

const fetchUserList = async () => {
  loading.value = true
  try {
    const res = await getUserList({
      page: currentPage.value,
      pageSize: pageSize.value,
      ...searchForm
    })
    if (res.data.code === 200) {
      userList.value = res.data.data.list || res.data.data
      total.value = res.data.data.total || 0
    }
  } catch {
    ElMessage.error('获取用户列表失败')
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.username = ''
  searchForm.role = ''
  searchForm.status = ''
  currentPage.value = 1
  fetchUserList()
}

// 修改角色
const handleRoleChange = async (row, newRole) => {
  try {
    const res = await updateUserRole({ userId: row.id, role: newRole })
    if (res.data.code === 200) {
      ElMessage.success(`已将「${row.real_name}」的角色修改为 ${roleLabel(newRole)}`)
    } else {
      ElMessage.error(res.data.message || '修改失败')
      fetchUserList() // 还原
    }
  } catch {
    ElMessage.error('操作失败')
    fetchUserList()
  }
}

// 审核通过
const approveUser = async (row) => {
  try {
    await ElMessageBox.confirm(`确认审核通过「${row.real_name}」的入驻申请？`, '审核确认', { type: 'info' })
    const res = await updateUserRole({ userId: row.id, role: row.role, status: 'normal' })
    if (res.data.code === 200) {
      ElMessage.success('审核通过')
      fetchUserList()
    } else {
      ElMessage.error(res.data.message || '操作失败')
    }
  } catch { /* 用户取消 */ }
}

// 禁用
const disableUser = async (row) => {
  try {
    await ElMessageBox.confirm(`确认禁用「${row.real_name}」？`, '禁用确认', { type: 'warning' })
    const res = await updateUserRole({ userId: row.id, status: 'disabled' })
    if (res.data.code === 200) {
      ElMessage.success('已禁用')
      fetchUserList()
    } else {
      ElMessage.error(res.data.message || '操作失败')
    }
  } catch { /* 用户取消 */ }
}

// 启用
const enableUser = async (row) => {
  try {
    const res = await updateUserRole({ userId: row.id, status: 'normal' })
    if (res.data.code === 200) {
      ElMessage.success('已启用')
      fetchUserList()
    } else {
      ElMessage.error(res.data.message || '操作失败')
    }
  } catch { /* 用户取消 */ }
}

const roleLabel = (role) => {
  const map = { admin: '管理员', customer: '普通用户', technician: '维修员' }
  return map[role] || role
}
</script>

<style scoped>
</style>
