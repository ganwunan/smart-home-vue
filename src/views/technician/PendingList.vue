<template>
  <el-card>
    <template #header>
      <span>待接任务</span>
    </template>

    <!-- 工单表格 -->
    <el-table :data="orderList" border stripe style="width: 100%"
              v-loading="loading" empty-text="暂无待接任务">
      <el-table-column prop="orderNo" label="工单编号" width="150" />
      <el-table-column prop="deviceType" label="设备类型" width="110" />
      <el-table-column prop="deviceBrand" label="品牌" width="100" />
      <el-table-column prop="description" label="故障描述" min-width="180" show-overflow-tooltip />
      <el-table-column prop="address" label="地址" min-width="160" show-overflow-tooltip />
      <el-table-column label="联系人" width="160">
        <template #default="{ row }">
          {{ row.contactName }} / {{ row.contactPhone }}
        </template>
      </el-table-column>
      <el-table-column prop="assignTime" label="派单时间" width="170" />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleAccept(row)">接单</el-button>
          <el-button type="danger" size="small" @click="handleReject(row)">拒单</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

  <!-- 拒单弹窗 -->
  <el-dialog v-model="rejectDialogVisible" title="拒单" width="450px" :close-on-click-modal="false">
    <p style="margin-bottom: 10px">工单编号：{{ rejectOrder.orderNo }}</p>
    <el-form label-width="80px">
      <el-form-item label="拒单原因" required>
        <el-input v-model="rejectReason" type="textarea" :rows="4"
                  placeholder="请输入拒单原因" maxlength="200" show-word-limit />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="rejectDialogVisible = false">取消</el-button>
      <el-button type="danger" @click="confirmReject" :loading="submitting">确认拒单</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyPendingList, acceptOrder, rejectOrder as rejectOrderApi } from '@/api/dispatch'

const loading = ref(false)
const submitting = ref(false)
const orderList = ref([])

// 加载待接单列表
const loadList = async () => {
  loading.value = true
  try {
    const res = await getMyPendingList()
    if (res.data.code === 200) {
      orderList.value = res.data.data || []
    } else {
      ElMessage.error(res.data.message || '获取待接任务失败')
    }
  } catch (e) {
    ElMessage.error('获取待接任务失败，请检查网络')
  } finally {
    loading.value = false
  }
}

// 接单
const handleAccept = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确认接受工单 ${row.orderNo}？`,
      '接单确认',
      { confirmButtonText: '确认', cancelButtonText: '取消', type: 'info' }
    )
  } catch {
    return
  }
  try {
    const res = await acceptOrder(row.id)
    if (res.data.code === 200) {
      ElMessage.success('接单成功')
      loadList()
    } else {
      ElMessage.error(res.data.message || '接单失败')
    }
  } catch (e) {
    ElMessage.error('接单失败，请检查网络')
  }
}

// 拒单弹窗
const rejectDialogVisible = ref(false)
const rejectOrder = ref({})
const rejectReason = ref('')

const handleReject = (row) => {
  rejectOrder.value = { ...row }
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请输入拒单原因')
    return
  }
  submitting.value = true
  try {
    const res = await rejectOrderApi(rejectOrder.value.id, { reason: rejectReason.value.trim() })
    if (res.data.code === 200) {
      ElMessage.success('已拒单')
      rejectDialogVisible.value = false
      loadList()
    } else {
      ElMessage.error(res.data.message || '拒单失败')
    }
  } catch (e) {
    ElMessage.error('拒单失败，请检查网络')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadList()
})
</script>

<style scoped>
</style>
