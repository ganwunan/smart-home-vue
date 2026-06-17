<template>
  <el-card shadow="hover" class="repair-card">
    <template #header>
      <div class="card-header">
        <span class="title">填写报修工单</span>
      </div>
    </template>

    <el-form :model="repairForm" :rules="rules" ref="formRef" label-width="110px" style="max-width: 650px; margin: 0 auto;">

      <!-- 联系人信息区域 -->
      <el-divider content-position="left">联系信息</el-divider>
      <el-form-item label="联系人姓名" prop="contactName">
        <el-input v-model="repairForm.contactName" placeholder="请输入您的姓名" clearable />
      </el-form-item>
      <el-form-item label="联系电话" prop="contactPhone">
        <el-input v-model="repairForm.contactPhone" placeholder="请输入手机号" clearable />
      </el-form-item>
      <el-form-item label="上门地址" prop="address">
        <el-input v-model="repairForm.address" placeholder="请输入需要维修的详细地址" clearable />
      </el-form-item>

      <!-- 设备信息区域 -->
      <el-divider content-position="left">设备信息</el-divider>
      <el-form-item label="设备类型" prop="deviceType">
        <el-select v-model="repairForm.deviceType" placeholder="请选择故障设备类型" style="width: 100%">
          <el-option label="智能门锁" value="智能门锁" />
          <el-option label="智能摄像头" value="智能摄像头" />
          <el-option label="智能灯光" value="智能灯光" />
          <el-option label="扫地机器人" value="扫地机器人" />
          <el-option label="空调" value="空调" />
          <el-option label="冰箱" value="冰箱" />
          <el-option label="洗衣机" value="洗衣机" />
          <el-option label="热水器" value="热水器" />
          <el-option label="油烟机" value="油烟机" />
          <el-option label="电视机" value="电视机" />
          <el-option label="其他" value="其他" />
        </el-select>
      </el-form-item>
      <el-form-item label="设备品牌" prop="deviceBrand">
        <el-input v-model="repairForm.deviceBrand" placeholder="例如：小米、华为、绿米等（选填）" clearable />
      </el-form-item>
      <el-form-item label="设备型号" prop="deviceModel">
        <el-input v-model="repairForm.deviceModel" placeholder="例如：X10 Pro（选填）" clearable />
      </el-form-item>

      <!-- 故障描述区域 -->
      <el-divider content-position="left">故障详情</el-divider>
      <el-form-item label="故障描述" prop="description">
        <el-input type="textarea" v-model="repairForm.description" :rows="4" placeholder="请详细描述设备出现的故障现象，以便维修员更好地准备..." />
      </el-form-item>

      <!-- 按钮操作区 -->
      <el-form-item style="margin-top: 30px;">
        <el-button type="primary" @click="submitForm" style="width: 120px;" :loading="loading">提交报修</el-button>
        <el-button @click="resetForm" style="width: 120px;">重置内容</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script>
import { ElMessage } from 'element-plus'
import { createRepair } from '@/api/repair'

export default {
  name: 'CreateRepair',
  data() {
    return {
      loading: false,
      repairForm: {
        contactName: '',
        contactPhone: '',
        address: '',
        deviceType: '',
        deviceBrand: '',
        deviceModel: '',
        description: ''
      },
      rules: {
        contactName: [{ required: true, message: '请输入联系人姓名', trigger: 'blur' }],
        contactPhone: [
          { required: true, message: '请输入联系电话', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
        ],
        address: [{ required: true, message: '请输入上门地址', trigger: 'blur' }],
        deviceType: [{ required: true, message: '请选择设备类型', trigger: 'change' }],
        description: [{ required: true, message: '请输入故障描述', trigger: 'blur' }]
      }
    }
  },
  mounted() {
    this.initUserInfo()
  },
  methods: {
    // 初始化时回显当前用户的电话等信息（如果 session 里有）
    initUserInfo() {
      const userInfo = JSON.parse(sessionStorage.getItem('userInfo')) || {}
      if(userInfo.realName || userInfo.username) {
        this.repairForm.contactName = userInfo.realName || userInfo.username
      }
      if(userInfo.phone) {
        this.repairForm.contactPhone = userInfo.phone
      }
    },
    // 提交表单逻辑
    submitForm() {
      if (!this.$refs.formRef) return

      this.$refs.formRef.validate((valid) => {
        if (valid) {
          this.loading = true

          // 获取用户信息
          const userInfo = JSON.parse(sessionStorage.getItem('userInfo')) || {}

          // 构造提交数据
          const submitData = {
            ...this.repairForm,//展开表单数据
            userId: userInfo.id || 1,//用户id 无则默认为1
            status: 'pending'//设置为待派单状态
          }
          //调用api 接口
          createRepair(submitData)
              .then(res => {
                if (res.data) {
                  ElMessage.success('报修工单提交成功！')
                  this.$router.push('/customer/myrepairlist')//跳转到表单页面
                } else {
                  ElMessage.error('提交失败')
                }
              })
              .catch(error => {
                console.error(error)
                ElMessage.error('服务器错误，请稍后重试')
              })
              .finally(() => {
                this.loading = false
              })
        }
      })
    },
    // 重置表单
    resetForm() {
      if (this.$refs.formRef) {
        this.$refs.formRef.resetFields()
      }
    }
  }
}
</script>

<style scoped>
.repair-card {
  margin: 20px;
}
.card-header {
  border-left: 4px solid #409EFF;
  padding-left: 10px;
}
.title {
  font-weight: bold;
  font-size: 16px;
}
</style>