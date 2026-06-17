<template>
  <el-card>
    <template #header>
      <span>我的任务</span>
    </template>

    <!-- 筛选栏 -->
    <el-form :inline="true" :model="searchForm" class="search-bar">
      <el-form-item label="状态">
        <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 150px">
          <el-option label="全部" value="" />
          <el-option label="已接单" value="accepted" />
          <el-option label="维修中" value="repairing" />
          <el-option label="已完成" value="completed" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 任务表格 -->
    <el-table :data="filteredList" border stripe style="width: 100%; cursor: pointer"
              @row-click="handleRowClick"
              v-loading="loading" empty-text="暂无任务">
      <el-table-column prop="orderNo" label="工单编号" width="150" />
      <el-table-column prop="deviceType" label="设备类型" width="110" />
      <el-table-column prop="description" label="故障描述" min-width="180" show-overflow-tooltip />
      <el-table-column prop="address" label="地址" min-width="150" show-overflow-tooltip />
      <el-table-column label="联系人" width="160">
        <template #default="{ row }">
          {{ row.contactName }} / {{ row.contactPhone }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.status)">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="assignTime" label="派单时间" width="170" />
      <el-table-column prop="acceptTime" label="接单时间" width="170" />
      <el-table-column label="操作" width="130" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status === 'accepted'" type="warning" size="small"
                     @click.stop="handleStart(row)">开始维修</el-button>
          <el-button v-else-if="row.status === 'repairing'" type="success" size="small"
                     @click.stop="handleComplete(row)">完成维修</el-button>
          <span v-else style="color: #999; font-size: 12px">已完成</span>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyTaskList, startRepair, completeRepair } from '@/api/dispatch'

const router = useRouter()
const loading = ref(false)
const taskList = ref([])

const searchForm = reactive({ status: '' })

// 状态筛选
const filteredList = computed(() => {
  if (!searchForm.status) return taskList.value
  return taskList.value.filter(item => item.status === searchForm.status)
})

const handleSearch = () => {
  // 前端过滤，computed 自动响应
}

const handleReset = () => {
  searchForm.status = ''
}

// 状态显示
const statusLabel = (status) => {
  const map = { accepted: '已接单', repairing: '维修中', completed: '已完成' }
  return map[status] || status
}

const statusTagType = (status) => {
  const map = { accepted: 'warning', repairing: '', completed: 'success' }
  return map[status] || 'info'
}

// 加载任务列表
const loadList = async () => {
  loading.value = true
  try {
    const res = await getMyTaskList()
    if (res.data.code === 200) {
      taskList.value = res.data.data || []
    } else {
      ElMessage.error(res.data.message || '获取任务列表失败')
    }
  } catch (e) {
    ElMessage.error('获取任务列表失败，请检查网络')
  } finally {
    loading.value = false
  }
}

// 开始维修
const handleStart = async (row) => {
  try {
    await ElMessageBox.confirm(
        `确认开始维修工单 ${row.orderNo}？`,
        '开始维修',
        { confirmButtonText: '确认', cancelButtonText: '取消', type: 'info' }
    )
  } catch {
    return
  }
  try {
    const res = await startRepair(row.id)
    if (res.data.code === 200) {
      ElMessage.success('已开始维修')
      loadList()
    } else {
      ElMessage.error(res.data.message || '操作失败')
    }
  } catch (e) {
    ElMessage.error('操作失败，请检查网络')
  }
}

// 完成维修
const handleComplete = async (row) => {
  try {
    await ElMessageBox.confirm(
        `确认完成工单 ${row.orderNo} 的维修？`,
        '完成维修',
        { confirmButtonText: '确认', cancelButtonText: '取消', type: 'success' }
    )
  } catch {
    return
  }
  try {
    const res = await completeRepair(row.id)
    if (res.data.code === 200) {
      ElMessage.success('维修完成')
      loadList()
    } else {
      ElMessage.error(res.data.message || '操作失败')
    }
  } catch (e) {
    ElMessage.error('操作失败，请检查网络')
  }
}

const handleRowClick = (row) => {
  router.push(`/technician/workpage/${row.id}`)
}

onMounted(() => {
  loadList()
})
</script>

<style scoped>
.search-bar {
  margin-bottom: 15px;
}
</style>
