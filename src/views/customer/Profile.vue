<template>
  <div class="profile">
    <!-- 个人信息卡片 -->
    <el-card class="info-card">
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
        <el-col :span="6" style="text-align: center;">
          <el-avatar :size="100">
            <el-icon size="80"><Avatar /></el-icon>
          </el-avatar>
        </el-col>
        <el-col :span="18">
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

    <!-- 修改密码卡片 -->
    <el-card class="pwd-card">
      <template #header>
        <span>修改密码</span>
      </template>
      <el-form ref="pwdFormRef" :model="pwdForm" :rules="pwdRules" label-width="100px" style="max-width: 450px;">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input type="password" v-model="pwdForm.oldPassword" placeholder="请输入原密码" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input type="password" v-model="pwdForm.newPassword" placeholder="请输入新密码" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input type="password" v-model="pwdForm.confirmPassword" placeholder="请再次输入新密码" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="changePwd(pwdFormRef)">修改密码</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getUserProfile, updateUserProfile, changePassword } from '@/api/user'

// ===== 个人信息 =====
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
    // 降级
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
      // 同步更新 sessionStorage
      const cached = JSON.parse(sessionStorage.getItem('userInfo') || '{}')
      cached.real_name = profileForm.real_name
      cached.phone = profileForm.phone
      cached.email = profileForm.email
      sessionStorage.setItem('userInfo', JSON.stringify(cached))
      Object.assign(originalProfile, { ...profileForm })
    } else {
      ElMessage.error(res.data.message || '保存失败')
    }
  } catch {
    ElMessage.error('网络错误，请稍后重试')
  }
}

// ===== 修改密码 =====
const pwdFormRef = ref()

const pwdForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirm = (rule, value, callback) => {
  if (value !== pwdForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const pwdRules = reactive({
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度 6~20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirm, trigger: 'blur' }
  ]
})

const changePwd = async (form) => {
  await form.validate(async valid => {
    if (valid) {
      try {
        const cached = JSON.parse(sessionStorage.getItem('userInfo') || '{}')
        const userId = cached.id
        const res = await changePassword(userId, {
          oldPassword: pwdForm.oldPassword,
          newPassword: pwdForm.newPassword
        })
        if (res.data.code === 200) {
          ElMessage.success('密码修改成功，请重新登录')
          sessionStorage.removeItem('userInfo')
          setTimeout(() => window.location.href = '/login', 1500)
        } else {
          ElMessage.error(res.data.message || '密码修改失败')
        }
      } catch {
        ElMessage.error('网络错误，请稍后重试')
      }
    }
  })
}
</script>

<style scoped>
.profile {
  max-width: 800px;
}
.info-card {
  margin-bottom: 20px;
}
.pwd-card {
  margin-bottom: 20px;
}
</style>
