import http from '@/utils/request'
// 1. 提交报修工单
// 对应后端 @PostMapping("/repairorder")
// Vite 代理去掉 /api 后 → /repairorder → 后端
export const createRepair = (data) => http.post('/api/repairorder', data)

// 2. 获取我的报修列表
// 对应后端 @GetMapping("/repairorder")
export const getMyRepairList = (params) => http.get('/api/repairorder', { params })

// 3. 获取报修详情
export const getRepairDetail = (id) => http.get(`/api/repairorder/${id}`)

// 4. 取消报修
// 对应后端 @PutMapping("/repairorder") (通用的修改接口)
export const cancelRepair = (id, cancelReason) => {
    const updateData = {
        id: id,
        status: 'cancelled',
        cancelReason: cancelReason
    }
    return http.put('/api/repairorder', updateData)
}

// 6. 提交工单评价
// 对应后端 @PostMapping("/evaluation")
export const evaluateRepair = (data) => http.post('/api/evaluation', data)

// 7. 确认验收（待验收 → 已完成）
export const confirmAcceptance = (data) => http.put('/api/tracking/status', data)