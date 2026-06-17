<template>
  <div class="register">
    <el-card class="registerCard" shadow="always">
      <el-form ref="frmRegister" :model="mymodel" :rules="myrule">
        <h2 style="text-align: center">用户注册</h2>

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

        <el-form-item prop="real_name">
          <el-input type="text" v-model="mymodel.real_name"
                    auto-complete="false" placeholder="真实姓名">
          </el-input>
        </el-form-item>

        <el-form-item prop="phone">
          <el-input type="text" v-model="mymodel.phone"
                    auto-complete="false" placeholder="手机号">
          </el-input>
        </el-form-item>

        <el-form-item prop="email">
          <el-input type="text" v-model="mymodel.email"
                    auto-complete="false" placeholder="邮箱（选填）">
          </el-input>
        </el-form-item>

        <el-form-item prop="role">
          <el-radio-group v-model="mymodel.role">
            <el-radio value="customer">普通用户</el-radio>
            <el-radio value="technician">维修员（申请入驻）</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="mymodel.role === 'technician'" style="margin-top: -10px;">
          <el-alert title="提示" type="info" :closable="false"
            description="维修员注册后状态为「待审核」，需要管理员审核通过后才能接单。"
            show-icon />
        </el-form-item>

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
  username: '',
  password: '',
  real_name: '',
  phone: '',
  email: '',
  role: 'customer'
})

const myrule = reactive({
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { min: 3, max: 50, message: '账号长度 3~50 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度 6~20 个字符', trigger: 'blur' }
  ],
  real_name: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择注册角色', trigger: 'change' }
  ]
})

const onRegister = async (form) => {
  await form.validate(valid => {
    if (valid) {
      const payload = { ...mymodel }
      if (!payload.email) payload.email = null
      http.post('/api/auth/register', payload).then(res => {
        if (res.status === 200 || res.status === 201) {
          if (res.data.code === 200) {
            ElMessage.success('注册成功，请登录')
            router.push('/login')
          } else {
            ElMessage.error(res.data.message || '注册失败，请重试')
          }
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
  top: 50px;
  width: 500px;
  margin: 0 auto;
  padding: 0 20px;
}
</style>
