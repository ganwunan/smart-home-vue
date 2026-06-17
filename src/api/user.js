import http from '@/utils/request'

// ========== 认证 ==========

// 登录
export const login = (data) => http.post('/api/auth/login', data)

// 注册
export const register = (data) => http.post('/api/auth/register', data)

// ========== 个人信息 ==========

// 获取个人信息
export const getUserProfile = (userId) => http.get('/api/user/info', { params: { userId } })

// 修改个人信息
export const updateUserProfile = (userId, data) => http.put('/api/user/info', data, { params: { userId } })

// 修改密码
export const changePassword = (userId, data) => http.put('/api/user/password', data, { params: { userId } })

// ========== 管理员 ==========

// 获取用户列表
export const getUserList = (params) => http.get('/api/admin/users', { params })

// 管理员修改用户角色/审核
export const updateUserRole = (data) => http.put('/api/admin/user/role', data)
