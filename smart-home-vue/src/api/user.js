import http from '@/utils/request'

// 登录
export const login = (data) => http.post('/login', data)

// 注册
export const register = (data) => http.post('/register', data)

// 获取用户列表
export const getUserList = (params) => http.get('/user', { params })

// 添加用户
export const addUser = (data) => http.post('/user', data)

// 修改用户
export const updateUser = (data) => http.put('/user', data)

// 删除用户
export const deleteUser = (id) => http.delete(`/user/${id}`)

// 获取个人信息
export const getUserProfile = () => http.get('/user/profile')

// 修改密码
export const changePassword = (data) => http.put('/user/password', data)
