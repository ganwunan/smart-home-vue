<template>
  <el-card>
    <template #header>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span>个人信息</span>
        <el-button v-if="!editing" type="primary" size="small" @click="startEdit">编辑资料</el-button>
        <div v-else>
          <el-button size="small" @click="cancelEdit">取消</el-button>
          <el-button type="primary" size="small" @click="saveProfile">保存</el-button>
        </div>
      </div>
    </template>
    <el-row :gutter="20">
      <el-col :span="4" style="text-align: center;">
        <el-avatar :size="100">
          <el-icon size="80"><Avatar /></el-icon>
        </el-avatar>
      </el-col>
      <el-col :span="20">
        <el-form :model="profileForm" label-width="80px" :disabled="!editing">
          <el-form-item label="账号">
            <el-input v-model="profileForm.username" disabled />
          </el-form-item>
          <el-form-item label="姓名">
            <el-input v-model="profileForm.real_name" />
          </el-form-item>
          <el-form-item label="手机号">
            <el-input v-model="profileForm.phone" />
          </el-form-item>
          <el-form-item label="邮箱">
            <el-input v-model="profileForm.email" />
          </el-form-item>
          <el-form-item label="角色">
            <el-tag v-if="profileForm.role === 'admin'" type="danger">管理员</el-tag>
            <el-tag v-else-if="profileForm.role === 'technician'" type="warning">维修员</el-tag>
            <el-tag v-else type="success">普通用户</el-tag>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getUserProfile, updateUserProfile } from '@/api/user'

const editing = ref(false)
const originalProfile = {}

const profileForm = reactive({
  username: '',
  real_name: '',
  phone: '',
  email: '',
  role: ''
})

onMounted(async () => {
  try {
    const cached = JSON.parse(sessionStorage.getItem('userInfo') || '{}')
    const userId = cached.id
    if (userId) {
      const res = await getUserProfile(userId)
      if (res.data.code === 200) {
        const info = res.data.data
        Object.assign(profileForm, info)
        Object.assign(originalProfile, info)
        return
      }
    }
    if (cached.username) {
      Object.assign(profileForm, cached)
      Object.assign(originalProfile, cached)
    }
  } catch {
    const cached = JSON.parse(sessionStorage.getItem('userInfo') || '{}')
    if (cached.username) {
      Object.assign(profileForm, cached)
      Object.assign(originalProfile, cached)
    }
  }
})

const startEdit = () => {
  editing.value = true
  Object.assign(originalProfile, { ...profileForm })
}

const cancelEdit = () => {
  editing.value = false
  Object.assign(profileForm, originalProfile)
}

const saveProfile = async () => {
  try {
    const cached = JSON.parse(sessionStorage.getItem('userInfo') || '{}')
    const userId = cached.id
    const res = await updateUserProfile(userId, {
      real_name: profileForm.real_name,
      phone: profileForm.phone,
      email: profileForm.email
    })
    if (res.data.code === 200) {
      ElMessage.success('保存成功')
      editing.value = false
      const cached = JSON.parse(sessionStorage.getItem('userInfo') || '{}')
      cached.real_name = profileForm.real_name
      cached.phone = profileForm.phone
      cached.email = profileForm.email
      sessionStorage.setItem('userInfo', JSON.stringify(cached))
    } else {
      ElMessage.error(res.data.message || '保存失败')
    }
  } catch {
    ElMessage.error('网络错误，请稍后重试')
  }
}
</script>

<style scoped>
</style>
