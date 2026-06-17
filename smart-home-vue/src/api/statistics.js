import http from '@/utils/request'

// 获取统计数据（看板）
export const getStatistics = () => http.get('/statistics/overview')

// 获取报修趋势
export const getRepairTrend = (params) => http.get('/statistics/trend', { params })

// 获取维修员绩效
export const getTechPerformance = (params) => http.get('/statistics/performance', { params })
