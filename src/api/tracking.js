import http from '@/utils/request'

// 1. 获取工单详情（维修工作页）
export const getOrderDetail = (id) => http.get(`/api/tracking/order/${id}`)

// 2. 更新工单状态（含自动记录）
export const updateStatus = (data) => http.put('/api/tracking/status', data)

// 3. 添加维修记录（文字+图片）
export const addRecord = (data) => http.post('/api/tracking/record', data)

// 4. 获取进度时间线
export const getTimeline = (id) => http.get(`/api/tracking/timeline/${id}`)

// 5. 查询历史维修记录
export const getHistory = (params) => http.get('/api/tracking/history', { params })
