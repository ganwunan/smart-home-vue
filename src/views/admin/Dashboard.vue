<template>
  <div class="dashboard">
    <!-- 顶部标题栏 -->
    <div class="page-header">
      <div class="header-left">
        <h2>数据看板</h2>
        <span class="subtitle">实时监控系统运营状态</span>
      </div>
      <el-button plain @click="handleExport">
        <el-icon><Download /></el-icon>
        导出报表
      </el-button>
    </div>

    <!-- 数据卡片 -->
    <div class="stats-grid">
      <div class="stat-card" v-for="(card, index) in statCards" :key="index">
        <div class="card-header">
          <span class="card-title">{{ card.title }}</span>
          <el-tag :type="card.trend > 0 ? 'success' : 'danger'" size="small" effect="plain">
            {{ card.trend > 0 ? '+' : '' }}{{ card.trend }}%
          </el-tag>
        </div>
        <div class="card-value">{{ card.value }}</div>
        <div class="card-desc">{{ card.desc }}</div>
      </div>
    </div>

    <!-- 图表区域 -->
    <el-row :gutter="20">
      <!-- 工单趋势 -->
      <el-col :span="14">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <div class="card-header-custom">
              <span>工单趋势</span>
              <el-radio-group v-model="trendRange" size="small">
                <el-radio-button label="week">近7天</el-radio-button>
                <el-radio-button label="month">近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChart" class="chart-container"></div>
        </el-card>
      </el-col>

      <!-- 设备类型分布 -->
      <el-col :span="10">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>设备故障分布</span>
          </template>
          <div ref="deviceChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <!-- 维修员排行 -->
      <el-col :span="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>维修员绩效</span>
          </template>
          <div class="rank-table">
            <div class="rank-header">
              <span class="rank-col-rank">排名</span>
              <span class="rank-col-name">姓名</span>
              <span class="rank-col-count">完成工单</span>
              <span class="rank-col-rating">评分</span>
            </div>
            <div class="rank-row" v-for="(item, index) in rankList" :key="index">
              <span class="rank-col-rank">
                <span class="rank-num" :class="'top-' + (index + 1)">{{ index + 1 }}</span>
              </span>
              <span class="rank-col-name">{{ item.name }}</span>
              <span class="rank-col-count">{{ item.completedCount }} 单</span>
              <span class="rank-col-rating">
                <el-icon class="star-icon"><Star /></el-icon>
                {{ item.avgRating }}
              </span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 满意度分布 -->
      <el-col :span="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>用户满意度</span>
          </template>
          <div ref="satisfactionChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { Download, Star } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import {
  getStatisticsOverview,
  getRepairTrend,
  getDeviceFailure,
  getTechnicianRank,
  getSatisfaction,
  exportStatistics
} from '@/api/statistics'

// 统计卡片数据
const statCards = ref([
  { title: '总工单数', value: '-', desc: '本月累计工单', trend: 0 },
  { title: '已完成', value: '-', desc: '完成率 -', trend: 0 },
  { title: '好评率', value: '-', desc: '基于 - 条评价', trend: 0 },
  { title: '平均耗时', value: '-', desc: '从接单到完成', trend: 0 }
])

// 趋势图时间范围
const trendRange = ref('week')

// 维修员排名
const rankList = ref([])

// 图表引用
const trendChart = ref(null)
const deviceChart = ref(null)
const satisfactionChart = ref(null)

// 图表实例
let trendInstance = null
let deviceInstance = null
let satisfactionInstance = null

// 模拟数据（后端不可用时使用）
const mockData = {
  overview: {
    totalOrders: 1286,
    completedOrders: 1024,
    goodRate: 96.8,
    avgProcessDays: 2.4
  },
  trend: {
    labels: ['01', '02', '03', '04', '05', '06'],
    counts: [180, 220, 195, 240, 210, 260]
  },
  deviceFailure: {
    devices: [
      { name: '空调', value: 435 },
      { name: '洗衣机', value: 310 },
      { name: '冰箱', value: 234 },
      { name: '摄像头', value: 185 },
      { name: '灯具', value: 122 }
    ]
  },
  technicianRank: {
    rankList: [
      { name: '张三', completedCount: 156, avgRating: 4.9 },
      { name: '李四', completedCount: 142, avgRating: 4.8 },
      { name: '王五', completedCount: 128, avgRating: 4.7 },
      { name: '赵六', completedCount: 115, avgRating: 4.6 },
      { name: '钱七', completedCount: 98, avgRating: 4.5 }
    ]
  },
  satisfaction: {
    satisfaction: [
      { rating: 5, count: 580 },
      { rating: 4, count: 320 },
      { rating: 3, count: 85 },
      { rating: 2, count: 25 },
      { rating: 1, count: 14 }
    ]
  }
}

// 加载统计数据
const loadStatistics = async () => {
  try {
    // 尝试调用后端接口（趋势图传当前range参数）
    const [overviewRes, trendRes, deviceRes, rankRes, satisfactionRes] = await Promise.all([
      getStatisticsOverview(),
      getRepairTrend({ range: trendRange.value }),
      getDeviceFailure(),
      getTechnicianRank(),
      getSatisfaction()
    ])

    // 更新卡片数据（使用后端返回的真实环比数据）
    updateStatCards(overviewRes.data)

    // 更新图表
    initTrendChart(trendRes.data)
    initDeviceChart(deviceRes.data)
    initSatisfactionChart(satisfactionRes.data)

    // 更新排名
    rankList.value = rankRes.data.rankList || []
  } catch (error) {
    console.log('后端接口未启动，使用模拟数据', error)

    // 使用模拟数据
    updateStatCards(mockData.overview)
    initTrendChart(mockData.trend)
    initDeviceChart(mockData.deviceFailure)
    initSatisfactionChart(mockData.satisfaction)
    rankList.value = mockData.technicianRank.rankList
  }
}

// 单独加载趋势图数据（切换时间范围时调用）
const loadTrendData = async () => {
  try {
    const rangeMap = { week: 'week', month: 'month' }
    const range = rangeMap[trendRange.value] || '6month'
    const trendRes = await getRepairTrend({ range })
    initTrendChart(trendRes.data)
  } catch (error) {
    console.log('趋势数据加载失败', error)
  }
}

// 监听趋势图时间范围切换
watch(trendRange, () => {
  loadTrendData()
})

// 更新统计卡片（使用后端返回的真实环比数据）
const updateStatCards = (data) => {
  if (!data) return

  const completionRate = data.totalOrders > 0
    ? Math.round(data.completedOrders / data.totalOrders * 100)
    : 0

  statCards.value = [
    {
      title: '总工单数',
      value: data.totalOrders || 0,
      desc: '本月累计工单',
      trend: data.ordersTrend ?? 0
    },
    {
      title: '已完成',
      value: data.completedOrders || 0,
      desc: `完成率 ${completionRate}%`,
      trend: data.completedTrend ?? 0
    },
    {
      title: '好评率',
      value: `${data.goodRate || 0}%`,
      desc: '基于评价数据',
      trend: data.goodRateTrend ?? 0
    },
    {
      title: '平均耗时',
      value: `${data.avgProcessDays || 0} 天`,
      desc: '从接单到完成',
      trend: data.avgDaysTrend ?? 0
    }
  ]
}

// 工单趋势图配置（支持 months/labels 两种字段名）
const initTrendChart = (data) => {
  if (!trendChart.value) return
  trendInstance = echarts.init(trendChart.value)

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#fff',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data?.labels || data?.months || [],
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisLabel: { color: '#6b7280' }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#f3f4f6', type: 'dashed' } },
      axisLabel: { color: '#6b7280' }
    },
    series: [{
      name: '工单数',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2, color: '#3b82f6' },
      itemStyle: { color: '#3b82f6' },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(59, 130, 246, 0.15)' },
          { offset: 1, color: 'rgba(59, 130, 246, 0)' }
        ])
      },
      data: data?.counts || []
    }]
  }

  trendInstance.setOption(option, true) // true = 完全替换配置
}

// 设备故障分布图配置
const initDeviceChart = (data) => {
  if (!deviceChart.value) return
  deviceInstance = echarts.init(deviceChart.value)

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444']

  const option = {
    tooltip: {
      trigger: 'item',
      backgroundColor: '#fff',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151' }
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: { color: '#6b7280' }
    },
    series: [{
      name: '设备类型',
      type: 'pie',
      radius: ['45%', '75%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 6,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: { show: false },
      emphasis: {
        label: {
          show: true,
          fontSize: 14,
          fontWeight: 'bold'
        }
      },
      data: (data?.devices || []).map((item, index) => ({
        ...item,
        itemStyle: { color: colors[index % colors.length] }
      }))
    }]
  }

  deviceInstance.setOption(option)
}

// 满意度分布图配置
const initSatisfactionChart = (data) => {
  if (!satisfactionChart.value) return
  satisfactionInstance = echarts.init(satisfactionChart.value)

  const satisfactionData = data?.satisfaction || []
  const ratingLabels = { 5: '非常满意', 4: '满意', 3: '一般', 2: '不满意', 1: '非常不满意' }
  const barColors = ['#10b981', '#34d399', '#fbbf24', '#f97316', '#ef4444']

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#fff',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151' },
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: satisfactionData.map(item => ratingLabels[item.rating] || `${item.rating}星`),
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisLabel: { color: '#6b7280' }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#f3f4f6', type: 'dashed' } },
      axisLabel: { color: '#6b7280' }
    },
    series: [{
      type: 'bar',
      barWidth: '40%',
      data: satisfactionData.map((item, index) => ({
        value: item.count,
        itemStyle: { color: barColors[index % barColors.length] }
      }))
    }]
  }

  satisfactionInstance.setOption(option)
}

// 导出报表（调用后端API下载Excel）
const handleExport = async () => {
  try {
    ElMessage.info('正在生成报表...')
    const res = await exportStatistics()
    // 创建Blob并触发下载
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    const now = new Date()
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
    link.href = url
    link.download = `统计报表_${dateStr}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('报表导出成功')
  } catch (error) {
    console.error('导出失败', error)
    ElMessage.error('报表导出失败，请重试')
  }
}

// 窗口大小改变时重绘图表
const handleResize = () => {
  trendInstance?.resize()
  deviceInstance?.resize()
  satisfactionInstance?.resize()
}

onMounted(() => {
  loadStatistics()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  trendInstance?.dispose()
  deviceInstance?.dispose()
  satisfactionInstance?.dispose()
})
</script>

<style scoped>
.dashboard {
  padding: 0;
}

/* 页面标题 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-left h2 {
  margin: 0 0 4px 0;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
}

.subtitle {
  font-size: 14px;
  color: #9ca3af;
}

/* 数据卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e5e7eb;
}

.stat-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.stat-card .card-title {
  font-size: 14px;
  color: #6b7280;
}

.stat-card .card-value {
  font-size: 28px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.stat-card .card-desc {
  font-size: 12px;
  color: #9ca3af;
}

/* 图表卡片 */
.chart-card {
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.chart-card :deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f3f4f6;
}

.chart-card :deep(.el-card__body) {
  padding: 20px;
}

.card-header-custom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 280px;
}

/* 排名表格 */
.rank-table {
  height: 280px;
}

.rank-header,
.rank-row {
  display: flex;
  align-items: center;
  padding: 12px 0;
}

.rank-header {
  font-size: 13px;
  color: #9ca3af;
  border-bottom: 1px solid #f3f4f6;
}

.rank-row {
  border-bottom: 1px solid #f9fafb;
}

.rank-row:last-child {
  border-bottom: none;
}

.rank-col-rank {
  width: 60px;
  text-align: center;
}

.rank-col-name {
  flex: 1;
}

.rank-col-count {
  width: 80px;
  text-align: right;
  color: #6b7280;
}

.rank-col-rating {
  width: 70px;
  text-align: right;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
}

.star-icon {
  color: #fbbf24;
}

.rank-num {
  display: inline-block;
  width: 24px;
  height: 24px;
  line-height: 24px;
  text-align: center;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
  background: #f3f4f6;
  color: #6b7280;
}

.rank-num.top-1 {
  background: #fef3c7;
  color: #d97706;
}

.rank-num.top-2 {
  background: #e5e7eb;
  color: #4b5563;
}

.rank-num.top-3 {
  background: #fef2f2;
  color: #dc2626;
}
</style>
