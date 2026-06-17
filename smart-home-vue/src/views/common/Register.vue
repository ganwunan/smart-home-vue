<template>
  <div class="register">
    <el-card class="registerCard" shadow="always">
      <el-form ref="frmRegister" :model="mymodel" :rules="myrule">
        <h2 style="text-align: center">用户注册</h2>
        <el-form-item prop="loginId">
          <el-input type="text" v-model="mymodel.loginId"
                    auto-complete="false" placeholder="登录账号">
          </el-input>
        </el-form-item>
        <el-form-item prop="currentPassword">
          <el-input type="password" v-model="mymodel.currentPassword"
                    auto-complete="false" placeholder="登录密码">
          </el-input>
        </el-form-item>
        <el-form-item prop="userName">
          <el-input type="text" v-model="mymodel.userName"
                    auto-complete="false" placeholder="姓名">
          </el-input>
        </el-form-item>
        <el-form-item prop="mobile">
          <el-input type="text" v-model="mymodel.mobile"
                    auto-complete="false" placeholder="电话">
          </el-input>
        </el-form-item>
        <el-form-item prop="email">
          <el-input type="text" v-model="mymodel.email"
                    auto-complete="false" placeholder="邮箱">
          </el-input>
        </el-form-item>
        <el-form-item></el-form-item>
        <el-form-item>
          <el-button type="primary" style="width: 100%"
                     @click="onRegister(frmRegister)">注册
          </el-button>
        </el-form-item>
        <div style="text-align: center;">
          <span>已有账号？</span>
          <el-link type="primary" @click="goLogin">返回登录</el-link>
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
const frmRegister = ref()

const mymodel = reactive({
  loginId: '',
  currentPassword: '',
  userName: '',
  mobile: '',
  email: ''
})

const myrule = reactive({
  loginId: [
    { required: true, message: '请输入账号', trigger: 'blur' }
  ],
  currentPassword: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ],
  userName: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  mobile: [
    { required: true, message: '请输入电话', trigger: 'blur' }
  ]
})

const onRegister = async (form) => {
  await form.validate(valid => {
    if (valid) {
      http.post('/register', mymodel).then(res => {
        if (res.status === 200 || res.status === 201) {
          ElMessage.success('注册成功，请登录')
          router.push('/login')
        } else {
          ElMessage.error('注册失败，请重试')
        }
      })
    } else {
      ElMessage.error('请完善注册信息')
    }
  })
}

const goLogin = () => {
  router.push('/login')
}
</script>
<style>
.register {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  background-color: #1a1a2e;
}
.registerCard {
  position: relative;
  top: 80px;
  width: 500px;
  margin: 0 auto;
  padding: 0 20px;
}
</style>
