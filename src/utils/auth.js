const TOKEN_KEY = 'smart_home_token'

// 获取 Token
export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

// 存储 Token
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

// 移除 Token
export function removeToken() {
  localStorage.removeItem(TOKEN_KEY)
}

// 获取当前登录用户信息
export function getUserInfo() {
  const userInfo = sessionStorage.getItem('userInfo')
  return userInfo ? JSON.parse(userInfo) : null
}

// 存储用户信息
export function setUserInfo(userInfo) {
  sessionStorage.setItem('userInfo', JSON.stringify(userInfo))
}

// 移除用户信息
export function removeUserInfo() {
  sessionStorage.removeItem('userInfo')
}

// 判断是否已登录
export function isLoggedIn() {
  return !!getToken()
}

// 根据 role 获取首页路由路径
export function getHomePath(role) {
  switch (role) {
    case 'admin':
      return '/admin'
    case 'customer':
      return '/customer'
    case 'technician':
      return '/technician'
    default:
      return '/login'
  }
}
