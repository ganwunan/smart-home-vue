import http from '@/utils/request'

// 获取当前用户ID（从sessionStorage读取）
function getUserIdHeader() {
  const info = sessionStorage.getItem('userInfo')
  if (info) {
    const user = JSON.parse(info)
    return { 'X-User-Id': user.id }
  }
  return {}
}

// 管理员-获取待派单列表
export const getPendingDispatchList = (params) => http.get('/dispatch/pending-list', { params })

// 获取所有可用维修员列表
export const getTechnicianList = () => http.get('/dispatch/technicians')

// 管理员派单
export const assignDispatch = (data) => http.post('/dispatch/assign', data)

// 维修员-获取待接单列表
export const getMyPendingList = () => http.get('/dispatch/my-pending', { headers: getUserIdHeader() })

// 维修员接单
export const acceptOrder = (id) => http.post(`/dispatch/accept/${id}`, null, { headers: getUserIdHeader() })

// 维修员拒单
export const rejectOrder = (id, data) => http.post(`/dispatch/reject/${id}`, data, { headers: getUserIdHeader() })

// 维修员-获取我的任务列表
export const getMyTaskList = () => http.get('/dispatch/my-tasks', { headers: getUserIdHeader() })

// 开始维修
export const startRepair = (id) => http.post(`/dispatch/start/${id}`, null, { headers: getUserIdHeader() })

// 完成维修
export const completeRepair = (id) => http.post(`/dispatch/complete/${id}`, null, { headers: getUserIdHeader() })
