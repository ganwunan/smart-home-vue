import { createRouter, createWebHashHistory } from 'vue-router'

import Login from '@/views/common/Login.vue'
import Register from '@/views/common/Register.vue'

// ---------- 管理员端 ----------
import AdminIndex from '@/views/admin/AdminIndex.vue'
import AdminHome from '@/views/admin/AdminHome.vue'
import Dashboard from '@/views/admin/Dashboard.vue'
import UserManage from '@/views/admin/UserManage.vue'
import PendingDispatch from '@/views/admin/PendingDispatch.vue'
import RepairHistory from "@/views/admin/RepairHistory.vue";


// ---------- 用户端 ----------
import CustomerIndex from '@/views/customer/CustomerIndex.vue'
import CustomerHome from '@/views/customer/CustomerHome.vue'
import Profile from '@/views/customer/Profile.vue'
import CreateRepair from '@/views/customer/CreateRepair.vue'
import MyRepairList from '@/views/customer/MyRepairList.vue'
import RepairDetail from '@/views/customer/RepairDetail.vue'

// ---------- 维修员端 ----------
import TechIndex from '@/views/technician/TechIndex.vue'
import TechHome from '@/views/technician/TechHome.vue'
import PendingList from '@/views/technician/PendingList.vue'
import MyTaskList from '@/views/technician/MyTaskList.vue'
import WorkPage from '@/views/technician/WorkPage.vue'

// ---------- 公共页面 ----------
import UserInfo from '@/views/common/UserInfo.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      component: Login,
      name: 'login'
    },
    {
      path: '/register',
      component: Register,
      name: 'register'
    },

    // ==================== 管理员端 ====================
    {
      path: '/admin',
      component: AdminIndex,
      children: [
        {
          path: '/admin/login',
          redirect: () => '/login'
        },
        {
          path: '/admin/home',
          component: AdminHome
        },
        {
          path: '/admin/dashboard',
          component: Dashboard
        },
        {
          path: '/admin/usermanage',
          component: UserManage
        },
        {
          path: '/admin/pendingdispatch',
          component: PendingDispatch
        },

        {
          path: '/admin/repairhistory',
          component: RepairHistory
        },
        {
          path: '/admin/userinfo',
          component: UserInfo
        }
      ]
    },

    // ==================== 用户端 ====================
    {
      path: '/customer',
      component: CustomerIndex,
      children: [
        {
          path: '/customer/login',
          redirect: () => '/login'
        },
        {
          path: '/customer/home',
          component: CustomerHome
        },
        {
          path: '/customer/profile',
          component: Profile
        },
        {
          path: '/customer/createrepair',
          component: CreateRepair
        },
        {
          path: '/customer/myrepairlist',
          component: MyRepairList
        },
        {
          path: '/customer/repairdetail/:id',
          name: 'repairdetail',
          component: RepairDetail
        },
        {
          path: '/customer/userinfo',
          component: UserInfo
        }
      ]
    },

    // ==================== 维修员端 ====================
    {
      path: '/technician',
      component: TechIndex,
      children: [
        {
          path: '/technician/login',
          redirect: () => '/login'
        },
        {
          path: '/technician/home',
          component: TechHome
        },
        {
          path: '/technician/pendinglist',
          component: PendingList
        },
        {
          path: '/technician/mytasklist',
          component: MyTaskList
        },
        {
          path: '/technician/workpage/:id',
          name: 'workpage',
          component: WorkPage
        },
        {
          path: '/technician/userinfo',
          component: UserInfo
        }
      ]
    }
  ]
})

export default router
