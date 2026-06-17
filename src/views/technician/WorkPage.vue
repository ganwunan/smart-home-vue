<template>
  <div class="work-page">
    <!-- 加载中 -->
    <el-card v-if="loading" class="order-card">
      <el-skeleton :rows="5" animated />
    </el-card>

    <template v-else>
    <!-- ==================== 工单信息卡片 ==================== -->
    <el-card class="order-card">
      <template #header>
        <div class="card-header">
          <span>工单信息</span>
          <el-tag :type="statusType" size="large" effect="dark">
            {{ statusMap[order.status] || order.status }}
          </el-tag>
        </div>
      </template>

      <el-descriptions :column="2" border>
        <el-descriptions-item label="工单编号">{{ order.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="设备类型">{{ order.deviceType }}</el-descriptions-item>
        <el-descriptions-item label="设备品牌">{{ order.deviceBrand || '-' }}</el-descriptions-item>
        <el-descriptions-item label="设备型号">{{ order.deviceModel || '-' }}</el-descriptions-item>
        <el-descriptions-item label="故障描述" :span="2">{{ order.description }}</el-descriptions-item>
        <el-descriptions-item label="报修地址" :span="2">{{ order.address }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ order.contactName || order.customerName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ order.contactPhone || order.customerPhone }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- ==================== 状态流转按钮 ==================== -->
    <el-card class="action-card" v-if="canOperate">
      <template #header><span>操作</span></template>

      <div class="action-area">
        <!-- 已接单 → 开始维修 -->
        <el-button v-if="order.status === 'accepted'"
                   type="warning" size="large"
                   :loading="startingRepair" :disabled="startingRepair"
                   @click="handleStartRepair">
          <el-icon><Tools /></el-icon> 开始维修
        </el-button>

        <!-- 维修中 → 申请验收 -->
        <el-button v-if="order.status === 'repairing'"
                   type="success" size="large"
                   :loading="applyingAcceptance" :disabled="applyingAcceptance"
                   @click="handleApplyAcceptance">
          <el-icon><Checked /></el-icon> 申请验收
        </el-button>

        <!-- 待验收 → 等待用户确认（只读） -->
        <el-alert v-if="order.status === 'pending_acceptance'"
                  title="已申请验收，等待用户确认..."
                  type="info" :closable="false" show-icon />
      </div>
    </el-card>

    <!-- ==================== 添加维修记录 ==================== -->
    <el-card class="record-card" v-if="canAddNote">
      <template #header><span>添加维修记录</span></template>

      <el-form :model="recordForm" label-width="80px">
        <el-form-item label="维修备注">
          <el-input v-model="recordForm.content"
                    type="textarea" :rows="4"
                    placeholder="请描述维修过程、更换的零件等..." />
        </el-form-item>
        <el-form-item label="现场照片">
          <el-upload
            class="upload-area"
            action="#"
            :auto-upload="false"
            list-type="picture-card"
            :on-preview="handlePreview"
            :on-remove="handleRemove"
            :on-change="handleFileChange"
            :file-list="fileList">
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitRecord"
                     :loading="submitting" :disabled="!recordForm.content.trim()">
            提交维修记录
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- ==================== 维修时间线 ==================== -->
    <el-card class="timeline-card">
      <template #header><span>维修进度</span></template>

      <el-timeline v-if="timeline.length > 0">
        <el-timeline-item
          v-for="(item, index) in timeline"
          :key="index"
          :timestamp="formatTime(item.time)"
          :type="item.color"
          :hollow="item.type !== 'status'"
          placement="top">
          <div class="timeline-content">
            <p>{{ item.content }}</p>
            <!-- 维修备注显示图片 -->
            <div v-if="item.recordType === 'repair_note' && item.imageUrls"
                 class="timeline-images">
              <el-image
                v-for="(url, i) in parseImages(item.imageUrls)"
                :key="i"
                :src="url"
                :preview-src-list="parseImages(item.imageUrls)"
                style="width: 80px; height: 80px; margin-right: 8px"
                fit="cover" />
            </div>
            <!-- 状态变更标识 -->
            <template v-if="item.recordType === 'status_change'">
              <el-tag size="small" type="info" class="status-change-tag">
                {{ item.oldStatus }} → {{ item.newStatus }}
              </el-tag>
            </template>
          </div>
        </el-timeline-item>
      </el-timeline>
      <el-empty v-else description="暂无进度记录" />
    </el-card>

    <!-- 图片预览弹窗 -->
    <el-dialog v-model="previewVisible" title="图片预览" width="600px">
      <img :src="previewUrl" style="width: 100%" />
    </el-dialog>
    </template>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getOrderDetail, updateStatus, addRecord, getTimeline } from '@/api/tracking'
import { startRepair as apiStartRepair } from '@/api/dispatch'

const route = useRoute()
const orderId = ref(Number(route.params.id))
const startingRepair = ref(false)
const applyingAcceptance = ref(false)

// ==================== 状态 ====================

const loading = ref(true)
const submitting = ref(false)
const order = reactive({})
const timeline = ref([])
const fileList = ref([])

const recordForm = reactive({
  content: '',
  imageUrls: ''
})

// 预览
const previewVisible = ref(false)
const previewUrl = ref('')

// ==================== 状态映射 ====================

const statusMap = {
  pending: '待派单',
  assigned: '已派单',
  accepted: '已接单',
  repairing: '维修中',
  pending_acceptance: '待验收',
  completed: '已完成',
  cancelled: '已取消'
}

const statusType = computed(() => {
  const map = {
    pending: 'danger',
    assigned: 'warning',
    accepted: 'primary',
    repairing: 'warning',
    pending_acceptance: 'info',
    completed: 'success',
    cancelled: 'info'
  }
  return map[order.status] || ''
})

// 可操作状态：已接单 / 维修中
const canOperate = computed(() => {
  return ['accepted', 'repairing', 'pending_acceptance'].includes(order.status)
})

// 可添加备注的状态
const canAddNote = computed(() => {
  return ['accepted', 'repairing'].includes(order.status)
})

// ==================== 初始化 ====================

onMounted(() => {
  fetchData()
})

async function fetchData() {
  loading.value = true
  try {
    const [detailRes, timelineRes] = await Promise.all([
      getOrderDetail(orderId.value),
      getTimeline(orderId.value)
    ])

    if (detailRes.data && detailRes.data.code === 200) {
      Object.assign(order, detailRes.data.data)
    }

    if (timelineRes.data && timelineRes.data.code === 200) {
      timeline.value = timelineRes.data.data || []
    }
  } catch (e) {
    ElMessage.error('加载工单数据失败')
  } finally {
    loading.value = false
  }
}

// ==================== 状态流转 ====================

function getTechId() {
  const info = sessionStorage.getItem('userInfo')
  if (info) {
    return JSON.parse(info).id || JSON.parse(info).userId
  }
  return null
}

async function handleStartRepair() {
  try {
    await ElMessageBox.confirm('确认开始维修？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'info'
    })
  } catch { return }

  startingRepair.value = true
  try {
    const res = await apiStartRepair(orderId.value)
    if (res.data.code === 200) {
      order.status = 'repairing'  // 立即更新本地状态，按钮消失
      ElMessage.success('状态已更新：维修中')
      fetchData()  // 后台刷新
    } else {
      ElMessage.error(res.data.msg || res.data.message || '操作失败')
    }
  } catch (e) {
    ElMessage.error('状态更新失败')
  } finally {
    startingRepair.value = false
  }
}

async function handleApplyAcceptance() {
  try {
    await ElMessageBox.confirm('确认申请验收？提交后等待用户确认。', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'info'
    })
  } catch { return }

  applyingAcceptance.value = true
  try {
    const res = await updateStatus({
      orderId: orderId.value,
      newStatus: 'pending_acceptance',
      technicianId: getTechId()
    })
    if (res.data.code === 200) {
      order.status = 'pending_acceptance'
      ElMessage.success('已申请验收，等待用户确认')
      fetchData()
    } else {
      ElMessage.error(res.data.msg || '操作失败')
    }
  } catch (e) {
    ElMessage.error('状态更新失败')
  } finally {
    applyingAcceptance.value = false
  }
}

// ==================== 添加维修记录 ====================

async function submitRecord() {
  if (!recordForm.content.trim()) {
    ElMessage.warning('请填写维修备注')
    return
  }

  submitting.value = true
  try {
    const res = await addRecord({
      orderId: orderId.value,
      technicianId: getTechId(),
      content: recordForm.content,
      imageUrls: recordForm.imageUrls || null
    })

    if (res.data.code === 200) {
      ElMessage.success('维修记录添加成功')
      recordForm.content = ''
      recordForm.imageUrls = ''
      fileList.value = []
      fetchData()
    } else {
      ElMessage.error(res.data.msg || '添加失败')
    }
  } catch (e) {
    ElMessage.error('添加维修记录失败')
  } finally {
    submitting.value = false
  }
}

// ==================== 图片处理 ====================

function handleFileChange(file) {
  // 将文件转 base64 存储到 imageUrls 字段
  const reader = new FileReader()
  reader.onload = (e) => {
    const urls = recordForm.imageUrls
      ? JSON.parse(recordForm.imageUrls)
      : []
    urls.push(e.target.result)
    recordForm.imageUrls = JSON.stringify(urls)
  }
  reader.readAsDataURL(file.raw)
}

function handleRemove(file, fileListNow) {
  const urls = recordForm.imageUrls
    ? JSON.parse(recordForm.imageUrls)
    : []
  // 根据 uid 移除对应的图片
  const remaining = fileListNow.map(f => {
    return new Promise(resolve => {
      const r = new FileReader()
      r.onload = e => resolve(e.target.result)
      r.readAsDataURL(f.raw)
    })
  })
  Promise.all(remaining).then(results => {
    recordForm.imageUrls = results.length > 0 ? JSON.stringify(results) : ''
  })
}

function handlePreview(file) {
  previewUrl.value = file.url
  previewVisible.value = true
}

function parseImages(imageUrls) {
  if (!imageUrls) return []
  try {
    return JSON.parse(imageUrls)
  } catch {
    return imageUrls.split(',').map(s => s.trim())
  }
}

// ==================== 时间格式化 ====================

function formatTime(time) {
  if (!time) return ''
  const d = new Date(time)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
</script>

<style scoped>
.work-page {
  max-width: 900px;
  min-height: calc(100vh - 80px);
}

.order-card,
.action-card,
.record-card,
.timeline-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.action-area {
  display: flex;
  align-items: center;
  gap: 16px;
}

.upload-area {
  width: 100%;
}

.timeline-content p {
  margin: 0 0 4px 0;
}

.timeline-images {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
}

.status-change-tag {
  margin-top: 4px;
}
</style>
