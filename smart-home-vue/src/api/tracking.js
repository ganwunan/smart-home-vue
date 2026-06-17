import http from '@/utils/request'

// 更新维修进度
export const updateTracking = (data) => http.post('/tracking/update', data)

// 获取维修记录
export const getTrackingList = (repairId) => http.get(`/tracking/list/${repairId}`)
