<template>
  <el-card>
    <template #header>
      <span>待派单管理</span>
    </template>

    <!-- 筛选栏 -->
    <el-form :inline="true" :model="searchForm" class="search-bar">
      <el-form-item label="工单编号">
        <el-input v-model="searchForm.orderNo" placeholder="请输入工单编号" clearable style="width: 200px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 工单表格 -->
    <el-table :data="filteredList" border stripe style="width: 100%"
              v-loading="loading" empty-text="暂无待派工单">
      <el-table-column prop="orderNo" label="工单编号" width="150" />
      <el-table-column prop="deviceType" label="设备类型" width="120" />
      <el-table-column prop="description" label="故障描述" min-width="180" show-overflow-tooltip />
      <el-table-column prop="address" label="地址" min-width="160" show-overflow-tooltip />
      <el-table-column prop="contactName" label="联系人" width="100" />
      <el-table-column prop="contactPhone" label="联系电话" width="130" />
      <el-table-column prop="submitTime" label="提交时间" width="170" />
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleAssign(row)">派单</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

  <!-- 派单弹窗 -->
  <el-dialog v-model="assignDialogVisible" title="派单" width="550px" :close-on-click-modal="false">
    <!-- 工单信息 -->
    <el-descriptions :column="2" border size="small" style="margin-bottom: 15px">
      <el-descriptions-item label="工单编号">{{ currentOrder.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="设备类型">{{ currentOrder.deviceType }}</el-descriptions-item>
      <el-descriptions-item label="联系人">{{ currentOrder.contactName }}</el-descriptions-item>
      <el-descriptions-item label="联系电话">{{ currentOrder.contactPhone }}</el-descriptions-item>
      <el-descriptions-item label="地址" :span="2">{{ currentOrder.address }}</el-descriptions-item>
      <el-descriptions-item label="故障描述" :span="2">{{ currentOrder.description }}</el-descriptions-item>
    </el-descriptions>

    <!-- 选择维修员 -->
    <el-form label-width="80px">
      <el-form-item label="选择维修员">
        <el-select v-model="selectedTechId" placeholder="请选择维修员" style="width: 100%"
                   @change="handleTechChange" filterable>
          <el-option v-for="tech in filteredTechnicianList" :key="tech.userId"
                     :label="tech.realName + '（' + tech.skillTypes + '）'"
                     :value="tech.userId">
            <span>{{ tech.realName }}</span>
            <span style="float: right; color: #8492a6; font-size: 12px">
              {{ tech.skillTypes }} | 评分 {{ tech.avgRating }}
            </span>
          </el-option>
        </el-select>
      </el-form-item>
    </el-form>

    <!-- 维修员详情 -->
    <el-descriptions v-if="selectedTech" :column="2" border size="small" title="维修员信息">
      <el-descriptions-item label="姓名">{{ selectedTech.realName }}</el-descriptions-item>
      <el-descriptions-item label="技能">{{ selectedTech.skillTypes }}</el-descriptions-item>
      <el-descriptions-item label="工龄">{{ selectedTech.workYears }} 年</el-descriptions-item>
      <el-descriptions-item label="完成工单">{{ selectedTech.completedOrders }} 单</el-descriptions-item>
      <el-descriptions-item label="平均评分">
        <el-rate v-model="selectedTech.avgRating" disabled show-score text-color="#ff9900" />
      </el-descriptions-item>
    </el-descriptions>

    <template #footer>
      <el-button @click="assignDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="confirmAssign" :loading="submitting"
                 :disabled="!selectedTechId">确认派单</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPendingDispatchList, getTechnicianList, assignDispatch } from '@/api/dispatch'

const loading = ref(false)
const submitting = ref(false)
const orderList = ref([])
const technicianList = ref([])

// 搜索
const searchForm = reactive({ orderNo: '' })

const filteredList = computed(() => {
  if (!searchForm.orderNo) return orderList.value
  return orderList.value.filter(item =>
    item.orderNo && item.orderNo.includes(searchForm.orderNo)
  )
})

const handleSearch = () => {
  loadPendingList()
}

const handleReset = () => {
  searchForm.orderNo = ''
  loadPendingList()
}

// 加载数据
const loadPendingList = async () => {
  loading.value = true
  try {
    const res = await getPendingDispatchList()
    if (res.data.code === 200) {
      orderList.value = res.data.data || []
    } else {
      ElMessage.error(res.data.message || '获取待派单列表失败')
    }
  } catch (e) {
    ElMessage.error('获取待派单列表失败，请检查网络')
  } finally {
    loading.value = false
  }
}

const loadTechnicians = async () => {
  try {
    const res = await getTechnicianList()
    if (res.data.code === 200) {
      technicianList.value = res.data.data || []
    }
  } catch (e) {
    console.error('获取维修员列表失败', e)
  }
}

// 派单弹窗
const assignDialogVisible = ref(false)
const currentOrder = ref({})
const selectedTechId = ref(null)
const selectedTech = ref(null)

// 按设备类型筛选技能匹配的维修员
const filteredTechnicianList = computed(() => {
  if (!currentOrder.value.deviceType) return technicianList.value
  const matched = technicianList.value.filter(t =>
    t.skillTypes && t.skillTypes.includes(currentOrder.value.deviceType)
  )
  return matched.length > 0 ? matched : technicianList.value
})

const handleAssign = (row) => {
  currentOrder.value = { ...row }
  selectedTechId.value = null
  selectedTech.value = null
  assignDialogVisible.value = true
  if (technicianList.value.length === 0) {
    loadTechnicians()
  }
}

const handleTechChange = (val) => {
  selectedTech.value = filteredTechnicianList.value.find(t => t.userId === val) || null
}

const confirmAssign = async () => {
  if (!selectedTechId.value) {
    ElMessage.warning('请先选择维修员')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确认将工单 ${currentOrder.value.orderNo} 派给 ${selectedTech.value.realName}？`,
      '派单确认',
      { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' }
    )
  } catch {
    return
  }
  submitting.value = true
  try {
    const res = await assignDispatch({
      orderId: currentOrder.value.id,
      technicianId: selectedTechId.value
    })
    if (res.data.code === 200) {
      ElMessage.success('派单成功')
      assignDialogVisible.value = false
      loadPendingList()
    } else {
      ElMessage.error(res.data.message || '派单失败')
    }
  } catch (e) {
    ElMessage.error('派单失败，请检查网络')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadPendingList()
  loadTechnicians()
})
</script>

<style scoped>
.search-bar {
  margin-bottom: 15px;
}
</style>
