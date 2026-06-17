<template>
  <div class="detail-container">
    <el-card shadow="hover">
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: bold; font-size: 16px;">
            工单详情
            <el-tag v-if="orderDetail" :type="getStatusType(orderDetail.status)" style="margin-left: 10px;">
              {{ getStatusText(orderDetail.status) }}
            </el-tag>
          </span>
          <el-button plain @click="$router.back()">返回列表</el-button>
        </div>
      </template>

      <!-- 数据加载骨架屏 -->
      <el-skeleton :rows="5" animated v-if="loading" />

      <!-- 详情描述列表 -->
      <el-descriptions :column="2" border v-if="!loading && orderDetail">
        <el-descriptions-item label="工单ID" :span="2">{{ orderDetail.id }}</el-descriptions-item>

        <el-descriptions-item label="设备类型">{{ orderDetail.deviceType }}</el-descriptions-item>
        <el-descriptions-item label="设备品牌/型号">
          {{ orderDetail.deviceBrand || '未提供' }} / {{ orderDetail.deviceModel || '未提供' }}
        </el-descriptions-item>

        <el-descriptions-item label="联系人姓名">{{ orderDetail.contactName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ orderDetail.contactPhone }}</el-descriptions-item>
        <el-descriptions-item label="上门地址" :span="2">{{ orderDetail.address }}</el-descriptions-item>

        <el-descriptions-item label="故障描述" :span="2">
          <span style="color: #666;">{{ orderDetail.description }}</span>
        </el-descriptions-item>

        <el-descriptions-item label="取消原因" :span="2" v-if="orderDetail.status === 'cancelled'">
          <span style="color: #F56C6C;">{{ orderDetail.cancelReason }}</span>
        </el-descriptions-item>
      </el-descriptions>

      <!-- 待验收 → 确认验收 -->
      <div style="margin-top: 30px; text-align: center;"
           v-if="orderDetail && orderDetail.status === 'pending_acceptance'">
        <el-alert type="success" :closable="false" show-icon
                  title="维修员已申请验收"
                  description="请确认维修是否完成，确认后工单将标记为已完成"
                  style="margin-bottom: 15px;" />
        <el-button type="primary" size="large" @click="handleConfirmAcceptance"
                   :loading="accepting" style="width: 200px;">
          确认验收
        </el-button>
      </div>

      <!-- 底部评价操作区 -->
      <div style="margin-top: 30px; text-align: center;" v-if="orderDetail && orderDetail.status === 'completed'">
        <el-button type="success" size="large" @click="dialogVisible = true" style="width: 200px;">
          评价本次服务
        </el-button>
      </div>
    </el-card>

    <!-- 评价弹窗 -->
    <el-dialog v-model="dialogVisible" title="维修服务评价" width="450px" destroy-on-close>
      <div style="text-align: center; margin-bottom: 20px;">
        <span style="display:block; margin-bottom: 15px; color: #606266;">您对本次维修服务满意吗？请打分</span>
        <el-rate v-model="evalForm.rating" :texts="['极差', '较差', '一般', '满意', '非常满意']" show-text size="large" />
      </div>

      <el-input
          v-model="evalForm.content"
          type="textarea"
          :rows="4"
          placeholder="请留下您宝贵的评价，这会帮助我们提供更好的服务..."
      />

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">暂不评价</el-button>
          <el-button type="primary" @click="submitEval" :loading="submitLoading">提交评价</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { getRepairDetail, evaluateRepair, confirmAcceptance } from '@/api/repair'
import { ElMessage } from 'element-plus'

export default {
  name: 'RepairDetail',
  data() {
    return {
      orderId: null,
      loading: true,
      submitLoading: false,
      accepting: false,
      orderDetail: null,
      dialogVisible: false,
      evalForm: {
        rating: 5,
        content: ''
      },
      statusMap: {
        'pending': { text: '待派单', type: 'info' },
        'assigned': { text: '已派单', type: 'warning' },
        'accepted': { text: '已接单', type: 'primary' },
        'repairing': { text: '维修中', type: 'primary' },
        'pending_acceptance': { text: '待验收', type: 'warning' },
        'completed': { text: '已完成', type: 'success' },
        'cancelled': { text: '已取消', type: 'info' }
      }
    }
  },
  mounted() {
    // 获取路由中的参数
    this.orderId = this.$route.params.id
    this.fetchDetail()
  },
  methods: {
    getStatusText(status) {
      return this.statusMap[status]?.text || status || '未知'
    },
    getStatusType(status) {
      return this.statusMap[status]?.type || 'info'
    },
    // 确认验收
    async handleConfirmAcceptance() {
      try {
        await this.$confirm('确认维修已完成？确认后无法撤回', '确认验收', {
          confirmButtonText: '确认', cancelButtonText: '取消', type: 'info'
        })
      } catch { return }
      this.accepting = true
      try {
        const userInfo = JSON.parse(sessionStorage.getItem('userInfo')) || {}
        const res = await confirmAcceptance({
          orderId: this.orderDetail.id,
          newStatus: 'completed',
          technicianId: this.orderDetail.technicianId || userInfo.id
        })
        if (res.data.code === 200) {
          ElMessage.success('验收成功')
          this.orderDetail.status = 'completed'
        } else {
          ElMessage.error(res.data.msg || res.data.message || '验收失败')
        }
      } catch (e) {
        ElMessage.error('网络异常，验收失败')
      } finally {
        this.accepting = false
      }
    },
    // 获取详情数据
    async fetchDetail() {
      this.loading = true
      try {
        const res = await getRepairDetail(this.orderId)
        // 根据后端的详情返回值获取对象
        this.orderDetail = res.data
      } catch (error) {
        ElMessage.error('获取工单详情失败')
      } finally {
        this.loading = false
      }
    },
    // 提交评价
    async submitEval() {
      if (!this.evalForm.content) {
        ElMessage.warning('请填写评价内容')
        return
      }
      this.submitLoading = true
      try {
        const userInfo = JSON.parse(sessionStorage.getItem('userInfo')) || {}

        const submitData = {
          orderId: this.orderDetail.id,
          userId: userInfo.id || 3,
          technicianId: this.orderDetail.technicianId || 2,
          rating: this.evalForm.rating,
          content: this.evalForm.content
        }

        // 调用接口
        const res = await evaluateRepair(submitData)

        // 核心判断：读取后端传回来的 success 标记
        if (res.data && res.data.success === false) {
          // 如果后端发现了重复评价
          ElMessage.warning(res.data.message)
          this.dialogVisible = false
        } else {
          // 正常评价成功
          ElMessage.success('感谢您的评价！')
          this.dialogVisible = false
          this.orderDetail.status = 'evaluated' // 隐藏评价按钮
        }

      } catch (error) {
        // 这里只处理真正的网络断开或代码崩溃
        ElMessage.error('网络或系统异常，操作失败')
      } finally {
        this.submitLoading = false
      }
    }
  }
}
</script>

<style scoped>
.detail-container {
  padding: 20px;
}
</style>