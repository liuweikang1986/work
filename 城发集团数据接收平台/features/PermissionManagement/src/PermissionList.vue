<template>
  <div class="permission-container">
    <el-tabs v-model="activeTab" type="border-card">
      <!-- 用户管理 -->
      <el-tab-pane label="用户管理" name="user">
        <div class="search-container">
          <el-form :inline="true" :model="userSearchForm">
            <el-form-item label="用户名">
              <el-input v-model="userSearchForm.username" placeholder="请输入用户名" clearable></el-input>
            </el-form-item>
            <el-form-item label="角色">
              <el-select v-model="userSearchForm.roleId" placeholder="请选择" clearable>
                <el-option label="系统管理员" value="1"></el-option>
                <el-option label="数据操作员" value="2"></el-option>
                <el-option label="数据查看员" value="3"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="userSearchForm.status" placeholder="请选择" clearable>
                <el-option label="启用" value="ACTIVE"></el-option>
                <el-option label="停用" value="INACTIVE"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleUserSearch"><i class="el-icon-search"></i> 查询</el-button>
              <el-button @click="handleUserReset"><i class="el-icon-refresh"></i> 重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <div class="table-container">
          <div class="table-toolbar">
            <div class="toolbar-left">
              <el-button type="primary" @click="handleAddUser"><i class="el-icon-plus"></i> 新增用户</el-button>
            </div>
          </div>

          <el-table :data="userList" border stripe style="width: 100%">
            <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
            <el-table-column prop="username" label="用户名" width="120"></el-table-column>
            <el-table-column prop="realName" label="姓名" width="100"></el-table-column>
            <el-table-column prop="phone" label="手机号" width="130"></el-table-column>
            <el-table-column prop="email" label="邮箱" min-width="180"></el-table-column>
            <el-table-column prop="roleName" label="角色" width="120">
              <template slot-scope="scope">
                <el-tag :type="getRoleTagType(scope.row.roleId)" size="small">{{ scope.row.roleName }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="orgName" label="所属组织" width="150"></el-table-column>
            <el-table-column prop="status" label="状态" width="80" align="center">
              <template slot-scope="scope">
                <el-switch v-model="scope.row.status" active-value="ACTIVE" inactive-value="INACTIVE"></el-switch>
              </template>
            </el-table-column>
            <el-table-column prop="lastLoginTime" label="最后登录" width="160" class-name="time-text"></el-table-column>
            <el-table-column label="操作" width="180" align="center">
              <template slot-scope="scope">
                <el-button type="text" size="small" @click="handleEditUser(scope.row)">编辑</el-button>
                <el-button type="text" size="small" @click="handleAssignRole(scope.row)">分配角色</el-button>
                <el-button type="text" size="small" @click="handleDeleteUser(scope.row)" style="color: var(--color-danger);">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination @size-change="handleUserSizeChange" @current-change="handleUserCurrentChange" :current-page="userPagination.currentPage" :page-sizes="[10, 20, 50]" :page-size="userPagination.pageSize" layout="total, sizes, prev, pager, next, jumper" :total="userPagination.total"></el-pagination>
          </div>
        </div>
      </el-tab-pane>

      <!-- 角色管理 -->
      <el-tab-pane label="角色管理" name="role">
        <div class="table-container">
          <div class="table-toolbar">
            <div class="toolbar-left">
              <el-button type="primary" @click="handleAddRole"><i class="el-icon-plus"></i> 新增角色</el-button>
            </div>
          </div>

          <el-table :data="roleList" border stripe style="width: 100%">
            <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
            <el-table-column prop="roleName" label="角色名称" width="150"></el-table-column>
            <el-table-column prop="roleCode" label="角色编码" width="120"></el-table-column>
            <el-table-column prop="description" label="描述" min-width="200"></el-table-column>
            <el-table-column prop="userCount" label="用户数" width="80" align="center"></el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="160" class-name="time-text"></el-table-column>
            <el-table-column label="操作" width="180" align="center">
              <template slot-scope="scope">
                <el-button type="text" size="small" @click="handleEditRole(scope.row)">编辑</el-button>
                <el-button type="text" size="small" @click="handleRolePermission(scope.row)">权限配置</el-button>
                <el-button type="text" size="small" @click="handleDeleteRole(scope.row)" style="color: var(--color-danger);">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 操作日志 -->
      <el-tab-pane label="操作日志" name="log">
        <div class="search-container">
          <el-form :inline="true" :model="logSearchForm">
            <el-form-item label="操作人">
              <el-input v-model="logSearchForm.username" placeholder="请输入操作人" clearable></el-input>
            </el-form-item>
            <el-form-item label="操作类型">
              <el-select v-model="logSearchForm.operationType" placeholder="请选择" clearable>
                <el-option label="新增" value="CREATE"></el-option>
                <el-option label="修改" value="UPDATE"></el-option>
                <el-option label="删除" value="DELETE"></el-option>
                <el-option label="查询" value="QUERY"></el-option>
                <el-option label="登录" value="LOGIN"></el-option>
                <el-option label="登出" value="LOGOUT"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="模块">
              <el-select v-model="logSearchForm.module" placeholder="请选择" clearable>
                <el-option label="用户管理" value="用户管理"></el-option>
                <el-option label="组织管理" value="组织管理"></el-option>
                <el-option label="人员管理" value="人员管理"></el-option>
                <el-option label="同步任务" value="同步任务"></el-option>
                <el-option label="下游系统" value="下游系统"></el-option>
                <el-option label="系统设置" value="系统设置"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="操作时间">
              <el-date-picker v-model="logSearchForm.dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="yyyy-MM-dd"></el-date-picker>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleLogSearch"><i class="el-icon-search"></i> 查询</el-button>
              <el-button @click="handleLogReset"><i class="el-icon-refresh"></i> 重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <div class="table-container">
          <div class="table-toolbar">
            <div class="toolbar-left">
              <el-button type="success" @click="handleExportLogs"><i class="el-icon-download"></i> 导出日志</el-button>
              <el-button type="warning" @click="handleClearLogs"><i class="el-icon-delete"></i> 清理日志</el-button>
            </div>
            <div class="toolbar-right">
              <span class="log-stats">共 {{ logPagination.total }} 条记录</span>
            </div>
          </div>

          <el-table :data="logList" border stripe style="width: 100%" v-loading="logLoading">
            <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
            <el-table-column prop="username" label="操作人" width="100"></el-table-column>
            <el-table-column prop="realName" label="姓名" width="100"></el-table-column>
            <el-table-column prop="operationType" label="操作类型" width="100" align="center">
              <template slot-scope="scope">
                <el-tag :type="getOperationTypeTag(scope.row.operationType)" size="small">{{ scope.row.operationTypeText }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="module" label="模块" width="120"></el-table-column>
            <el-table-column prop="operationContent" label="操作内容" min-width="200" show-overflow-tooltip></el-table-column>
            <el-table-column prop="ipAddress" label="IP地址" width="140"></el-table-column>
            <el-table-column prop="userAgent" label="设备信息" width="150" show-overflow-tooltip></el-table-column>
            <el-table-column prop="operationTime" label="操作时间" width="160"></el-table-column>
            <el-table-column label="操作" width="100" align="center" fixed="right">
              <template slot-scope="scope">
                <el-button type="text" size="small" @click="handleViewLogDetail(scope.row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination @size-change="handleLogSizeChange" @current-change="handleLogCurrentChange" :current-page="logPagination.currentPage" :page-sizes="[10, 20, 50, 100]" :page-size="logPagination.pageSize" layout="total, sizes, prev, pager, next, jumper" :total="logPagination.total"></el-pagination>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 新增/编辑用户弹窗 -->
    <el-dialog :title="userDialogTitle" :visible.sync="userDialogVisible" width="500px" :close-on-click-modal="false">
      <el-form ref="userForm" :model="userForm" :rules="userRules" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userForm.username" placeholder="请输入用户名"></el-input>
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="userForm.realName" placeholder="请输入姓名"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="userForm.phone" placeholder="请输入手机号"></el-input>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="userForm.email" placeholder="请输入邮箱"></el-input>
        </el-form-item>
        <el-form-item label="所属组织" prop="orgId">
          <el-cascader v-model="userForm.orgId" :options="orgTreeData" :props="{ label: 'orgName', value: 'orgId' }" placeholder="请选择组织" style="width: 100%;"></el-cascader>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="userDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleUserSubmit">确定</el-button>
      </span>
    </el-dialog>

    <!-- 分配角色弹窗 -->
    <el-dialog title="分配角色" :visible.sync="roleDialogVisible" width="400px">
      <el-form label-width="80px">
        <el-form-item label="用户">
          <span>{{ currentUser.realName }}</span>
        </el-form-item>
        <el-form-item label="角色">
          <el-checkbox-group v-model="selectedRoles">
            <el-checkbox label="1">系统管理员</el-checkbox>
            <el-checkbox label="2">数据操作员</el-checkbox>
            <el-checkbox label="3">数据查看员</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleRoleSubmit">确定</el-button>
      </span>
    </el-dialog>

    <!-- 日志详情弹窗 -->
    <el-dialog title="日志详情" :visible.sync="logDetailVisible" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="日志ID">{{ logDetail.logId }}</el-descriptions-item>
        <el-descriptions-item label="操作类型">
          <el-tag :type="getOperationTypeTag(logDetail.operationType)" size="small">{{ logDetail.operationTypeText }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作人">{{ logDetail.username }} ({{ logDetail.realName }})</el-descriptions-item>
        <el-descriptions-item label="所属组织">{{ logDetail.orgName }}</el-descriptions-item>
        <el-descriptions-item label="模块" :span="2">{{ logDetail.module }}</el-descriptions-item>
        <el-descriptions-item label="操作内容" :span="2">{{ logDetail.operationContent }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ logDetail.ipAddress }}</el-descriptions-item>
        <el-descriptions-item label="设备信息">{{ logDetail.userAgent }}</el-descriptions-item>
        <el-descriptions-item label="操作时间" :span="2">{{ logDetail.operationTime }}</el-descriptions-item>
        <el-descriptions-item label="请求参数" :span="2">
          <pre class="json-content">{{ logDetail.requestParams || '{}' }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="响应结果" :span="2">
          <pre class="json-content">{{ logDetail.responseResult || '{}' }}</pre>
        </el-descriptions-item>
      </el-descriptions>
      <span slot="footer" class="dialog-footer">
        <el-button @click="logDetailVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'PermissionList',
  data() {
    return {
      activeTab: 'user',
      userSearchForm: { username: '', roleId: '', status: '' },
      userList: [],
      userPagination: { currentPage: 1, pageSize: 10, total: 0 },
      userDialogVisible: false,
      userDialogTitle: '新增用户',
      userForm: { username: '', realName: '', phone: '', email: '', orgId: '' },
      userRules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }]
      },
      roleDialogVisible: false,
      currentUser: {},
      selectedRoles: [],
      roleList: [
        { roleId: '1', roleName: '系统管理员', roleCode: 'SYS_ADMIN', description: '拥有系统所有权限，可进行系统配置、用户管理、数据管理等', userCount: 2, createTime: '2026-01-01 10:00:00' },
        { roleId: '2', roleName: '数据操作员', roleCode: 'DATA_OPERATOR', description: '可进行数据维护、同步任务执行等操作', userCount: 5, createTime: '2026-01-01 10:00:00' },
        { roleId: '3', roleName: '数据查看员', roleCode: 'DATA_VIEWER', description: '仅可查看数据和监控信息', userCount: 10, createTime: '2026-01-01 10:00:00' }
      ],
      logSearchForm: { username: '', operationType: '', module: '', dateRange: [] },
      logList: [],
      logPagination: { currentPage: 1, pageSize: 10, total: 0 },
      logLoading: false,
      logDetailVisible: false,
      logDetail: {},
      orgTreeData: [
        { orgId: '1', orgName: '集团总部', children: [
          { orgId: '2', orgName: '人力资源部' },
          { orgId: '3', orgName: '财务部' }
        ]}
      ]
    }
  },
  created() {
    this.loadUserData()
    this.loadLogData()
  },
  methods: {
    loadUserData() {
      this.userList = [
        { userId: '1', username: 'admin', realName: '管理员', phone: '138****1234', email: 'admin@company.com', roleId: '1', roleName: '系统管理员', orgName: '集团总部', status: 'ACTIVE', lastLoginTime: '2026-04-21 09:10:00' },
        { userId: '2', username: 'zhangsan', realName: '张三', phone: '139****5678', email: 'zhangsan@company.com', roleId: '2', roleName: '数据操作员', orgName: '人力资源部', status: 'ACTIVE', lastLoginTime: '2026-04-21 09:00:00' },
        { userId: '3', username: 'lisi', realName: '李四', phone: '137****9012', email: 'lisi@company.com', roleId: '3', roleName: '数据查看员', orgName: '财务部', status: 'ACTIVE', lastLoginTime: '2026-04-20 18:00:00' }
      ]
      this.userPagination.total = 3
    },
    loadLogData() {
      this.logLoading = true
      setTimeout(() => {
        this.logList = [
          { logId: 'LOG20260421001', username: 'admin', realName: '管理员', operationType: 'CREATE', operationTypeText: '新增', module: '用户管理', operationContent: '新增用户：张三', ipAddress: '192.168.1.100', userAgent: 'Chrome 120 / Windows 10', orgName: '集团总部', operationTime: '2026-04-21 09:15:00', requestParams: '{"username":"zhangsan","roleId":"2"}', responseResult: '{"code":200,"message":"success"}' },
          { logId: 'LOG20260421002', username: 'admin', realName: '管理员', operationType: 'UPDATE', operationTypeText: '修改', module: '组织管理', operationContent: '修改组织：人力资源部', ipAddress: '192.168.1.100', userAgent: 'Chrome 120 / Windows 10', orgName: '集团总部', operationTime: '2026-04-21 09:10:00', requestParams: '{"orgId":"2","orgName":"人力资源部"}', responseResult: '{"code":200,"message":"success"}' },
          { logId: 'LOG20260421003', username: 'zhangsan', realName: '张三', operationType: 'QUERY', operationTypeText: '查询', module: '人员管理', operationContent: '查询人员列表，筛选条件：部门=财务部', ipAddress: '192.168.1.101', userAgent: 'Firefox 121 / Windows 10', orgName: '人力资源部', operationTime: '2026-04-21 09:05:00', requestParams: '{"page":1,"pageSize":10,"orgId":"3"}', responseResult: '{"code":200,"data":{"total":50,"list":[]}}' },
          { logId: 'LOG20260421004', username: 'admin', realName: '管理员', operationType: 'DELETE', operationTypeText: '删除', module: '同步任务', operationContent: '删除同步任务：测试任务', ipAddress: '192.168.1.100', userAgent: 'Chrome 120 / Windows 10', orgName: '集团总部', operationTime: '2026-04-21 08:50:00', requestParams: '{"taskId":"T001"}', responseResult: '{"code":200,"message":"success"}' },
          { logId: 'LOG20260421005', username: 'admin', realName: '管理员', operationType: 'LOGIN', operationTypeText: '登录', module: '系统登录', operationContent: '用户登录系统', ipAddress: '192.168.1.100', userAgent: 'Chrome 120 / Windows 10', orgName: '集团总部', operationTime: '2026-04-21 08:30:00', requestParams: '{"username":"admin"}', responseResult: '{"code":200,"message":"success","token":"xxx"}' },
          { logId: 'LOG20260420006', username: 'lisi', realName: '李四', operationType: 'UPDATE', operationTypeText: '修改', module: '下游系统', operationContent: '修改下游系统配置：OA协同办公系统', ipAddress: '192.168.1.102', userAgent: 'Safari 17 / MacOS', orgName: '财务部', operationTime: '2026-04-20 17:30:00', requestParams: '{"systemId":"S001","apiUrl":"https://oa.company.com"}', responseResult: '{"code":200,"message":"success"}' }
        ]
        this.logPagination.total = 6
        this.logLoading = false
      }, 300)
    },
    getRoleTagType(roleId) {
      const typeMap = { '1': 'danger', '2': 'success', '3': 'warning' }
      return typeMap[roleId] || ''
    },
    getOperationTypeTag(type) {
      const typeMap = { 'CREATE': 'success', 'UPDATE': 'warning', 'DELETE': 'danger', 'QUERY': 'info' }
      return typeMap[type] || ''
    },
    handleUserSearch() { this.loadUserData() },
    handleUserReset() { this.userSearchForm = { username: '', roleId: '', status: '' }; this.loadUserData() },
    handleUserSizeChange(val) { this.userPagination.pageSize = val; this.loadUserData() },
    handleUserCurrentChange(val) { this.userPagination.currentPage = val; this.loadUserData() },
    handleAddUser() { this.userDialogTitle = '新增用户'; this.userForm = { username: '', realName: '', phone: '', email: '', orgId: '' }; this.userDialogVisible = true },
    handleEditUser(row) { this.userDialogTitle = '编辑用户'; this.userForm = { ...row }; this.userDialogVisible = true },
    handleAssignRole(row) { this.currentUser = row; this.selectedRoles = [row.roleId]; this.roleDialogVisible = true },
    handleDeleteUser(row) { this.$confirm('确定要删除该用户吗？', '提示', { type: 'warning' }).then(() => { this.$message.success('删除成功'); this.loadUserData() }).catch(() => {}) },
    handleUserSubmit() {
      this.$refs.userForm.validate(valid => {
        if (valid) { this.$message.success(this.userDialogTitle + '成功'); this.userDialogVisible = false; this.loadUserData() }
      })
    },
    handleRoleSubmit() { this.$message.success('角色分配成功'); this.roleDialogVisible = false },
    handleAddRole() { this.$message.info('新增角色功能开发中') },
    handleEditRole(row) { this.$message.info('编辑角色功能开发中') },
    handleRolePermission(row) { this.$message.info('权限配置功能开发中') },
    handleDeleteRole(row) { this.$confirm('确定要删除该角色吗？', '提示', { type: 'warning' }).then(() => { this.$message.success('删除成功') }).catch(() => {}) },
    handleLogSearch() { this.loadLogData() },
    handleLogReset() { this.logSearchForm = { username: '', operationType: '', module: '', dateRange: [] }; this.loadLogData() },
    handleLogSizeChange(val) { this.logPagination.pageSize = val; this.loadLogData() },
    handleLogCurrentChange(val) { this.logPagination.currentPage = val; this.loadLogData() },
    handleViewLogDetail(row) {
      this.logDetail = { ...row }
      this.logDetailVisible = true
    },
    handleExportLogs() {
      this.$confirm('确定要导出日志吗？', '提示', {
        type: 'info'
      }).then(() => {
        this.$message.success('日志导出任务已创建，请稍后在下载中心查看')
      }).catch(() => {})
    },
    handleClearLogs() {
      this.$prompt('请输入要保留的天数', '清理日志', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputValue: '180',
        inputPattern: /^\d+$/,
        inputErrorMessage: '请输入数字'
      }).then(({ value }) => {
        this.$message.success(`已清理 ${value} 天前的日志`)
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.permission-container { height: 100%; }
.search-container { background-color: var(--color-background); border-radius: var(--radius-md); padding: var(--spacing-lg); margin-bottom: var(--spacing-md); box-shadow: var(--shadow-level-1); }
.table-container { background-color: var(--color-background); border-radius: var(--radius-md); padding: var(--spacing-md); box-shadow: var(--shadow-level-1); }
.table-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--spacing-md); }
.toolbar-left { display: flex; gap: var(--spacing-sm); }
.toolbar-right { display: flex; align-items: center; }
.log-stats { color: var(--color-text-secondary); font-size: 14px; }
.json-content {
  background-color: #f5f7fa;
  padding: 10px;
  border-radius: 4px;
  margin: 0;
  font-size: 12px;
  max-height: 150px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
}
.pagination-container { margin-top: var(--spacing-md); text-align: right; }
</style>
