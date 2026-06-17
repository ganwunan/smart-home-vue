<template>
  <div class="common-header">
    <el-row>
      <el-col :span="12" class="logo-container">
        <span class="title">智能家居维修系统</span>
      </el-col>
      <el-col :span="12" class="user">
        <span>{{ userInfo.real_name }}</span>&nbsp;&nbsp;
        <el-link :underline="false" type="primary" @click="logout">
          <el-icon><SwitchButton /></el-icon>
        </el-link>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const userInfo = reactive({
  real_name: ''
})

onMounted(() => {
  if (sessionStorage.getItem('userInfo') != null) {
    const info = JSON.parse(sessionStorage.getItem('userInfo'))
    userInfo.real_name = info.real_name
  }
})

const logout = () => {
  sessionStorage.removeItem('userInfo')
  router.push('/')
}
</script>

<style scoped>
.common-header {
  box-sizing: border-box;
  width: 100%;
  height: 72px;
  min-width: 600px;
  padding: 5px;
  background: #324057;
  color: #fff;
}
.logo-container {
  line-height: 60px;
  min-width: 400px;
}
.title {
  vertical-align: middle;
  font-size: 22px;
  letter-spacing: 3px;
  margin-left: 20px;
}
.user {
  line-height: 60px;
  text-align: right;
  float: right;
  padding-right: 20px;
}
</style>
