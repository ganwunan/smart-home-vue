<template>
  <div class="repair-history">
    <!-- ==================== 搜索筛选 ==================== -->
    <el-card class="filter-card">
      <el-form :inline="true" :model="query" class="filter-form">
        <el-form-item label="设备类型">
          <el-select v-model="query.deviceType" placeholder="全部" clearable
                     style="width: 180px">
            <el-option label="智能门锁" value="智能门锁" />
            <el-option label="智能摄像头" value="智能摄像头" />
            <el-option label="智能灯光" value="智能灯光" />
            <el-option label="智能窗帘" value="智能窗帘" />
            <el-option label="扫地机器人" value="扫地机器人" />
            <el-option label="智能音响" value="智能音响" />
          </el-select>
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="query.address" placeholder="输入地址关键词" clearable
                    style="width: 200px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- ==================== 历史记录表格 ==================== -->
    <el-card class="table-card">
      <template #header>
        <span>维修历史记录（共 {{ total }} 条）</span>
      </template>

      <el-table :data="records" border stripe v-loading="loading" style="width: 100%">
        <el-table-column prop="orderNo" label="工单编号" width="150" />
        <el-table-column prop="deviceType" label="设备类型" width="120" />
        <el-table-column prop="description" label="故障描述" min-width="200"
                         show-overflow-tooltip />
        <el-table-column prop="customerName" label="报修人" width="100" />
        <el-table-column prop="address" label="地址" min-width="160"
                         show-overflow-tooltip />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="statusTypeMap[row.status]" size="small">
              {{ statusMap[row.status] || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="submitTime" label="提交时间" width="170">
          <template #default="{ row }">
            {{ formatTime(row.submitTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="finishTime" label="完成时间" width="170">
          <template #default="{ row }">
            {{ formatTime(row.finishTime) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small"
                       @click="goDetail(row.orderId)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="query.current"
          v-model:page-size="query.size"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSearch"
          @current-change="handleSearch" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getHistory } from '@/api/tracking'

const router = useRouter()

// ==================== 状态 ====================

const loading = ref(false)
const records = ref([])
const total = ref(0)

const query = reactive({
  deviceType: '',
  address: '',
  current: 1,
  size: 10
})

const statusMap = {
  pending: '待派单',
  assigned: '已派单',
  accepted: '已接单',
  repairing: '维修中',
  pending_acceptance: '待验收',
  completed: '已完成',
  cancelled: '已取消'
}

const statusTypeMap = {
  pending: 'danger',
  assigned: 'warning',
  accepted: '',
  repairing: 'warning',
  pending_acceptance: 'info',
  completed: 'success',
  cancelled: 'info'
}

// ==================== 初始化 ====================

onMounted(() => {
  fetchHistory()
})

async function fetchHistory() {
  loading.value = true
  try {
    const res = await getHistory({
      deviceType: query.deviceType || undefined,
      address: query.address || undefined,
      current: query.current,
      size: query.size
    })

    if (res.data.code === 200) {
      const data = res.data.data
      records.value = data.records || []
      total.value = data.total || 0
    } else {
      ElMessage.error(res.data.msg || '查询失败')
    }
  } catch (e) {
    ElMessage.error('查询历史记录失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.current = 1
  fetchHistory()
}

function handleReset() {
  query.deviceType = ''
  query.address = ''
  query.current = 1
  fetchHistory()
}

function goDetail(orderId) {
  router.push(`/customer/repairdetail/${orderId}`)
}

function formatTime(time) {
  if (!time) return ''
  const d = new Date(time)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
</script>

<style scoped>
.repair-history {
  width: 100%;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
