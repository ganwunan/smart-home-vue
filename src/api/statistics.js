import http from '@/utils/request'

// 获取统计数据概览（卡片数据，含环比）
export const getStatisticsOverview = () => http.get('/api/statistics/overview')

// 获取工单趋势数据（支持 range: week/month/6month）
export const getRepairTrend = (params) => http.get('/api/statistics/trend', { params })

// 获取设备故障类型统计
export const getDeviceFailure = () => http.get('/api/statistics/device-failure')

// 获取维修员排名
export const getTechnicianRank = () => http.get('/api/statistics/technician-rank')

// 获取满意度分布
export const getSatisfaction = () => http.get('/api/statistics/satisfaction')

// 导出统计报表
export const exportStatistics = () => http.get('/api/statistics/export', { responseType: 'blob' })
