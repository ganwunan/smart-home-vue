<template>
  <el-card shadow="hover" class="list-card">
    <template #header>
      <div class="card-header">
        <span class="title">我的工单列表</span>
      </div>
    </template>

    <!-- 顶部状态切换标签 -->
    <el-tabs v-model="activeStatus">
      <el-tab-pane label="全部工单" name="all"></el-tab-pane>
      <el-tab-pane label="处理中" name="processing"></el-tab-pane>
      <el-tab-pane label="已完成" name="completed"></el-tab-pane>
      <el-tab-pane label="已取消" name="cancelled"></el-tab-pane>
    </el-tabs>

    <!-- 工单数据表格 -->
    <el-table :data="filteredList" style="width: 100%" v-loading="loading" stripe border>
      <el-table-column prop="id" label="工单ID" width="100" align="center" />
      <el-table-column prop="deviceType" label="故障设备" width="130" />
      <el-table-column prop="description" label="故障描述" show-overflow-tooltip />
      <el-table-column label="当前状态" width="120" align="center">
        <template #default="scope">
          <el-tag :type="getStatusType(scope.row.status)" effect="light">
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" fixed="right" align="center">
        <template #default="scope">
          <el-button size="small" type="primary" @click="goDetail(scope.row.id)">查看详情</el-button>
          <!-- 仅在待派单(pending)状态下允许取消 -->
          <el-button
              v-if="scope.row.status === 'pending'"
              size="small" type="danger" plain
              @click="handleCancel(scope.row.id)">
            取消
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script>
import { getMyRepairList, cancelRepair } from '@/api/repair'
import { ElMessage, ElMessageBox } from 'element-plus'

export default {
  name: 'MyRepairList',
  data() {
    return {
      activeStatus: 'all',
      allOrders: [],
      loading: false,
      statusMap: {
        'pending': { text: '待派单', type: 'info' },
        'assigned': { text: '已派单', type: 'warning' },
        'accepted': { text: '维修员已接单', type: 'primary' },
        'repairing': { text: '正在维修中', type: 'primary' },
        'completed': { text: '维修已完成', type: 'success' },
        'cancelled': { text: '已取消', type: 'info' }
      }
    }
  },
  computed: {
    // 前端计算属性：根据 Tabs 过滤列表
    filteredList() {
      if (this.activeStatus === 'all') return this.allOrders

      if (this.activeStatus === 'processing') {
        // 处理中的状态集合
        const processingStatuses = ['pending', 'assigned', 'accepted', 'repairing']
        //使用 filter + includes 判断：只要订单的 status 在这四个状态之一，就返回。
        return this.allOrders.filter(order => processingStatuses.includes(order.status))
      }
      // 匹配对应状态 (completed, cancelled)
      return this.allOrders.filter(order => order.status === this.activeStatus)
    }
  },
  mounted() {
    this.fetchOrders()
  },
  methods: {
    //根据状态码获取相应文本
    getStatusText(status) {
      //?. 是可选链操作符：如果 statusMap[status] 不存在，返回 undefined
      //如果没有找到映射文字，就显示原始状态码(status),为空则显示未知状态
      return this.statusMap[status]?.text || status || '未知状态'
    },
    //根据状态码获取相应的样式（颜色等）
    getStatusType(status) {
      return this.statusMap[status]?.type || 'info'
    },

    // 从后端获取当前用户的所有工单
    async fetchOrders() {
      this.loading = true
      try {
        //JSON.parse将JSON字符串解析为 JavaScript 对象
        const userInfo = JSON.parse(sessionStorage.getItem('userInfo')) || {}
        // 这里传入 userId 作为查询参数
        const res = await getMyRepairList({ userId: userInfo.id || 1 })

        // 根据后端的真实返回解析，Java 接口直接返回了 List，所以是在 res.data
        this.allOrders = res.data || []
      } catch (error) {
        ElMessage.error('获取列表失败，请检查网络')
      } finally {
        this.loading = false
      }
    },
    // 跳转到详情页面
    goDetail(id) {
      this.$router.push(`/customer/repairdetail/${id}`)
    },
    // 取消工单操作
    handleCancel(id) {
      ElMessageBox.prompt('请输入取消工单的原因', '温馨提示', {
        confirmButtonText: '确定取消',
        cancelButtonText: '暂不取消',
        inputPattern: /.+/,
        inputErrorMessage: '取消原因不能为空',
        type: 'warning'
      }).then(async ({ value }) => {
        try {
          // 调用修改后的取消方法（内部其实发的是 PUT 请求）
          await cancelRepair(id, value)
          ElMessage.success('工单已成功取消')
          this.fetchOrders() // 重新获取列表刷新状态
        } catch(err) {
          ElMessage.error('请求异常或取消失败')
        }
      }).catch(() => {
        // 点击取消不做处理
      })
    }
  }
}
</script>

<style scoped>
.list-card {
  margin: 20px;
}
.card-header {
  border-left: 4px solid #409EFF;
  padding-left: 10px;
}
.title {
  font-weight: bold;
  font-size: 16px;
}
</style>