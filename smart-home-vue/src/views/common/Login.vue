<template>
  <div class="login">
    <el-card class="loginCard" shadow="always">
      <el-form ref="frmLogin" :model="mymodel" :rules="myrule">
        <h2 style="text-align: center">智能家居维修系统</h2>
        <el-form-item prop="username">
          <el-input type="text" v-model="mymodel.username"
                    auto-complete="false" placeholder="登录账号">
          </el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input type="password" v-model="mymodel.password"
                    auto-complete="false" placeholder="登录密码">
          </el-input>
        </el-form-item>
        <el-form-item></el-form-item>
        <el-form-item>
          <el-button type="primary" style="width: 100%"
                     @click="login(frmLogin)">登录
          </el-button>
        </el-form-item>
        <div style="text-align: center;">
          <span>没有账号？</span>
          <el-link type="primary" @click="goRegister">立即注册</el-link>
        </div>
      </el-form>
    </el-card>
  </div>
</template>
<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/utils/request'
import { useRouter } from 'vue-router'

const router = useRouter()
const frmLogin = ref()

const mymodel = reactive({
  username: '',
  password: ''
})

const myrule = reactive({
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
})

const login = async (form) => {
  await form.validate(valid => {
    if (valid) {
      http.post('/api/auth/login', mymodel).then(res => {
        if (res.status === 200 || res.status === 201) {
          let data = res.data
          if (data.code === 200) {
            let userInfo = data.data
            sessionStorage.setItem('userInfo', JSON.stringify(userInfo))
            // 根据角色跳转不同端
            if (userInfo.role === 'admin') {
              router.push('/admin')
            } else if (userInfo.role === 'customer') {
              router.push('/customer')
            } else if (userInfo.role === 'technician') {
              router.push('/technician')
            }
          } else {
            ElMessage.error(data.message || '账号密码错误，请重试')
          }
        } else {
          ElMessage.error('登录失败，请重试')
        }
      })
    } else {
      ElMessage.error('账号密码不能为空')
    }
  })
}

const goRegister = () => {
  router.push('/register')
}
</script>
<style>
.login {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  background-color: #1a1a2e;
}
.loginCard {
  position: relative;
  top: 150px;
  width: 500px;
  margin: 0 auto;
  padding: 0 20px;
}
</style>
