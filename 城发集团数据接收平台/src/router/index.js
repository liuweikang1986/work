import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../../features/Login/src/Login.vue')
  },
  {
    path: '/',
    component: () => import('../components/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../../features/Dashboard/src/Dashboard.vue'),
        meta: { title: '数据看板' }
      },
      {
        path: 'organization',
        name: 'Organization',
        component: () => import('../../features/OrganizationManagement/src/OrganizationList.vue'),
        meta: { title: '组织管理' }
      },
      {
        path: 'person',
        name: 'Person',
        component: () => import('../../features/PersonManagement/src/PersonList.vue'),
        meta: { title: '人员管理' }
      },
      {
        path: 'sync-task',
        name: 'SyncTask',
        component: () => import('../../features/SyncTaskManagement/src/SyncTaskList.vue'),
        meta: { title: '同步任务' }
      },
      {
        path: 'downstream-system',
        name: 'DownstreamSystem',
        component: () => import('../../features/SystemManagement/src/DownstreamSystemList.vue'),
        meta: { title: '下游系统管理' }
      },
      {
        path: 'monitoring',
        name: 'Monitoring',
        component: () => import('../../features/Monitoring/src/Monitoring.vue'),
        meta: { title: '监控大屏' }
      },
      {
        path: 'permission',
        name: 'Permission',
        component: () => import('../../features/PermissionManagement/src/PermissionList.vue'),
        meta: { title: '权限管理' }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('../../features/Profile/src/Profile.vue'),
        meta: { title: '个人中心' }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('../../features/Settings/src/Settings.vue'),
        meta: { title: '系统设置' }
      },
      {
        path: 'data-receive',
        name: 'DataReceive',
        component: () => import('../../features/DataReceive/src/DataReceive.vue'),
        meta: { title: '数据接收配置' }
      }
    ]
  },
  {
    path: '*',
    redirect: '/dashboard'
  }
]

const router = new VueRouter({
  mode: 'history',
  routes,
  base: '/'
})

export default router
