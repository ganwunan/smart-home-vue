<template>
  <el-dialog
    v-model="dialogVisible"
    title="修改密码"
    width="440px"
    :close-on-click-modal="false"
    destroy-on-close
    @closed="handleClosed"
  >
    <el-form
      ref="pwdFormRef"
      :model="pwdForm"
      :rules="pwdRules"
      label-width="80px"
      size="default"
    >
      <el-form-item label="原密码" prop="oldPassword">
        <el-input
          type="password"
          v-model="pwdForm.oldPassword"
          placeholder="请输入原密码"
          show-password
        />
      </el-form-item>
      <el-form-item label="新密码" prop="newPassword">
        <el-input
          type="password"
          v-model="pwdForm.newPassword"
          placeholder="6~20 个字符"
          show-password
        />
      </el-form-item>
      <el-form-item label="确认密码" prop="confirmPassword">
        <el-input
          type="password"
          v-model="pwdForm.confirmPassword"
          placeholder="请再次输入新密码"
          show-password
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleCancel">取 消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">
        确认修改
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { changePassword } from '@/api/user'

const emit = defineEmits(['update:visible', 'success'])

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const dialogVisible = ref(false)
watch(() => props.visible, (val) => { dialogVisible.value = val })
watch(dialogVisible, (val) => { emit('update:visible', val) })

// ---------- 表单 ----------
const pwdFormRef = ref()
const submitting = ref(false)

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
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度 6~20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirm, trigger: 'blur' }
  ]
})

// ---------- 操作 ----------
const handleSubmit = async () => {
  await pwdFormRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      const cached = JSON.parse(sessionStorage.getItem('userInfo') || '{}')
      const res = await changePassword(cached.id, {
        oldPassword: pwdForm.oldPassword,
        newPassword: pwdForm.newPassword
      })
      if (res.data.code === 200) {
        ElMessage.success('密码修改成功，请重新登录')
        sessionStorage.removeItem('userInfo')
        emit('success')
        setTimeout(() => {
          window.location.href = '/#/login'
        }, 1200)
      } else {
        ElMessage.error(res.data.message || '密码修改失败')
      }
    } catch {
      ElMessage.error('网络错误，请稍后重试')
    } finally {
      submitting.value = false
    }
  })
}

const handleCancel = () => {
  dialogVisible.value = false
}

const handleClosed = () => {
  pwdFormRef.value?.resetFields()
}
</script>
