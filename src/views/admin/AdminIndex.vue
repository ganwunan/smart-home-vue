<template>
  <!--系统管理员首页: index页面框架布局-->
  <el-container class="index">
    <el-header class="header">
      <el-row>
        <!--左侧logo区域-->
        <el-col :span="12" class="logo-container">
          <img src="../../assets/logo.png" class="logo"/>
          <span class="title">管理控制台</span>
        </el-col>
        <!--右侧用户信息区域-->
        <el-col :span="12" class="user">
          <span>{{ state.userInfo.real_name }}</span>&nbsp;&nbsp;
          <el-link :underline="false" type="primary" @click="logout">
            <el-icon><SwitchButton /></el-icon>
          </el-link>
        </el-col>
      </el-row>
    </el-header>
    <el-container class="container">
      <el-aside class="lefter">
        <el-scrollbar>
          <el-menu
              class="el-menu-vertical"
              background-color="#324057"
              text-color="#fff"
              active-text-color="#409eff">

            <!-- 数据统计 -->
            <router-link to="/admin/dashboard">
              <el-menu-item index="1">
                <el-icon><DataAnalysis /></el-icon>数据统计看板
              </el-menu-item>
            </router-link>

            <!-- 人员管理 -->
            <el-sub-menu index="2">
              <template #title>
                <el-icon><Menu /></el-icon>人员管理
              </template>
              <router-link to="/admin/usermanage">
                <el-menu-item index="2-1">
                  <el-icon><User /></el-icon>用户管理
                </el-menu-item>
              </router-link>
            </el-sub-menu>

            <!-- 工单管理 -->
            <el-sub-menu index="3">
              <template #title>
                <el-icon><Menu /></el-icon>工单管理
              </template>
              <router-link to="/admin/pendingdispatch">
                <el-menu-item index="3-1">
                  <el-icon><Guide /></el-icon>待派单管理
                </el-menu-item>
              </router-link>
              
              <router-link to="/admin/repairhistory">
                <el-menu-item index="3-3">
                  <el-icon><Clock /></el-icon>维修历史
                </el-menu-item>
              </router-link>
            </el-sub-menu>

            <!-- 个人中心 -->
            <el-sub-menu index="4">
              <template #title>
                <el-icon><Menu /></el-icon>个人中心
              </template>
              <router-link to="/admin/userinfo">
                <el-menu-item index="4-1">
                  <el-icon><Avatar /></el-icon>个人信息
                </el-menu-item>
              </router-link>
              <el-menu-item index="4-2" @click="showPwdDialog = true">
                <el-icon><Lock /></el-icon>密码修改
              </el-menu-item>
            </el-sub-menu>

            <!-- 退出系统 -->
            <el-menu-item index="5" @click="logout">
              <el-icon><SwitchButton /></el-icon>退出系统
            </el-menu-item>

          </el-menu>
        </el-scrollbar>
      </el-aside>
      <el-main class="content">
        <el-scrollbar>
          <!--通过router-view加载其他组件-->
          <router-view></router-view>
        </el-scrollbar>
      </el-main>
    </el-container>

    <!-- 修改密码弹窗 -->
    <ChangePasswordDialog v-model:visible="showPwdDialog" />
  </el-container>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ChangePasswordDialog from '@/components/ChangePasswordDialog.vue'

const router = useRouter()
const showPwdDialog = ref(false)

let state = reactive({
  userInfo: {
    username: '',
    real_name: '',
    phone: '',
    email: ''
  }
})

onMounted(() => {
  if (sessionStorage.getItem('userInfo') != null) {
    state.userInfo = JSON.parse(sessionStorage.getItem('userInfo'))
  }
  const path = router.currentRoute.value.path
  if (path === '/admin' || path === '/admin/login') {
    router.push('/admin/home')
  }
})

const logout = () => {
  sessionStorage.removeItem('userInfo')
  router.push('/')
}
</script>

<style scoped>
/*定义index页面的布局及样式*/
.index {
  width: 100%;
  height: 100%;
}
/*头部样式*/
.header {
  box-sizing: border-box;
  width: 100%;
  height: 72px;
  min-width: 600px;
  padding: 5px;
  background: #324057;
  color: #fff;
  border-bottom: 1px solid #324057;
}
.logo-container {
  line-height: 60px;
  min-width: 400px;
}
.logo {
  height: 50px;
  width: 50px;
  margin-right: 5px;
  vertical-align: middle;
  display: inline-block;
}
.title {
  vertical-align: middle;
  font-size: 22px;
  letter-spacing: 3px;
}
.user {
  line-height: 60px;
  text-align: right;
  float: right;
  padding-right: 20px;
}

.container{
  box-sizing: border-box;
  width: 100%;
  height: calc(100% - 72px);
}

/*左侧菜单样式*/
.lefter {
  box-sizing: border-box;
  width: 220px;
  min-height: 100%;
  margin: 0;
  padding: 0;
  background-color: #324057;
}
.el-menu {
  border: none;
}

.el-menu-vertical:not(.el-menu--collapse) {
  width: 220px;
  min-height: 400px;
  margin: 0;
  padding: 0;
}
.el-menu-vertical {
  margin: 0;
  width: 220px;
  margin: 0;
  padding: 0;
}
.el-submenu .el-menu-item {
  min-width: 220px;
}
.el-menu-item{
  width: 220px;
}
a {
  text-decoration: none;
}

.el-menu-item.is-active{
  background-color: #296a4d;
}

.content {
  padding: 20px;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
}
</style>
