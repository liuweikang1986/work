<template>
  <div class="sync-task-container">
    <!-- 搜索区域 -->
    <div class="search-container">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="任务名称">
          <el-input v-model="searchForm.taskName" placeholder="请输入任务名称" clearable></el-input>
        </el-form-item>
        <el-form-item label="同步类型">
          <el-select v-model="searchForm.syncType" placeholder="请选择" clearable>
            <el-option label="增量同步" value="INCREMENT"></el-option>
            <el-option label="全量同步" value="FULL"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="源系统">
          <el-select v-model="searchForm.sourceSystem" placeholder="请选择" clearable">
            <el-option label="集团HR系统" value="GROUP_HR"></el-option>
            <el-option label="邮箱系统" value="EMAIL_SYSTEM"></el-option>
            <el-option label="统一认证" value="AUTH_SYSTEM"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option label="成功" value="SUCCESS"></el-option>
            <el-option label="失败" value="FAILED"></el-option>
            <el-option label="进行中" value="RUNNING"></el-option>
            <el-option label="待执行" value="PENDING"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="执行时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
          ></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <i class="el-icon-search"></i> 查询
          </el-button>
          <el-button @click="handleReset">
            <i class="el-icon-refresh"></i> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作按钮 -->
    <div class="table-container">
      <div class="table-toolbar">
        <div class="toolbar-left">
          <el-button type="primary" @click="handleAddTask">
            <i class="el-icon-plus"></i> 新建任务
          </el-button>
          <el-button type="success" @click="handleSyncNow">
            <i class="el-icon-refresh"></i> 立即同步
          </el-button>
          <el-button @click="handleBatchRetry">
            <i class="el-icon-refresh-left"></i> 批量重试
          </el-button>
        </div>
        <div class="toolbar-right">
          <el-button icon="el-icon-refresh" circle @click="handleRefresh"></el-button>
        </div>
      </div>

      <!-- 表格 -->
      <el-table
        :data="tableData"
        v-loading="loading"
        border
        stripe
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="50" align="center"></el-table-column>
        <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
        <el-table-column prop="taskName" label="任务名称" min-width="150"></el-table-column>
        <el-table-column prop="syncType" label="同步类型" width="100" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.syncType === 'INCREMENT' ? 'success' : 'primary'" size="small">
              {{ scope.row.syncTypeText }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sourceSystem" label="源系统" width="120"></el-table-column>
        <el-table-column prop="targetSystem" label="目标系统" width="120"></el-table-column>
        <el-table-column prop="recordCount" label="记录数" width="80" align="center"></el-table-column>
        <el-table-column prop="successCount" label="成功数" width="80" align="center">
          <template slot-scope="scope">
            <span style="color: var(--color-success);">{{ scope.row.successCount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="failCount" label="失败数" width="80" align="center">
          <template slot-scope="scope">
            <span v-if="scope.row.failCount > 0" style="color: var(--color-danger);">{{ scope.row.failCount }}</span>
            <span v-else>0</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90" align="center">
          <template slot-scope="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ scope.row.statusText }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="160" class-name="time-text"></el-table-column>
        <el-table-column prop="duration" label="耗时" width="80" align="center"></el-table-column>
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="handleView(scope.row)">详情</el-button>
            <el-button type="text" size="small" @click="handleRetry(scope.row)" v-if="scope.row.status === 'FAILED'">重试</el-button>
            <el-button type="text" size="small" @click="handleViewLog(scope.row)">日志</el-button>
            <el-button type="text" size="small" @click="handleDelete(scope.row)" style="color: var(--color-danger);">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.currentPage"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pagination.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
        ></el-pagination>
      </div>
    </div>

    <!-- 新建任务弹窗 -->
    <el-dialog title="新建同步任务" :visible.sync="dialogVisible" width="550px" :close-on-click-modal="false">
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="任务名称" prop="taskName">
          <el-input v-model="form.taskName" placeholder="请输入任务名称"></el-input>
        </el-form-item>
        <el-form-item label="同步类型" prop="syncType">
          <el-select v-model="form.syncType" placeholder="请选择" style="width: 100%;">
            <el-option label="增量同步" value="INCREMENT"></el-option>
            <el-option label="全量同步" value="FULL"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="源系统" prop="sourceSystem">
          <el-select v-model="form.sourceSystem" placeholder="请选择" style="width: 100%;">
            <el-option label="集团HR系统" value="GROUP_HR"></el-option>
            <el-option label="邮箱系统" value="EMAIL_SYSTEM"></el-option>
            <el-option label="统一认证" value="AUTH_SYSTEM"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="目标系统" prop="targetSystem">
          <el-select v-model="form.targetSystem" placeholder="请选择" style="width: 100%;">
            <el-option label="本地数据库" value="LOCAL_DB"></el-option>
            <el-option label="下游系统" value="DOWNSTREAM"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="执行策略" prop="scheduleType">
          <el-select v-model="form.scheduleType" placeholder="请选择" style="width: 100%;">
            <el-option label="手动执行" value="MANUAL"></el-option>
            <el-option label="实时同步" value="REALTIME"></el-option>
            <el-option label="每小时" value="HOURLY"></el-option>
            <el-option label="每天" value="DAILY"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input type="textarea" v-model="form.description" placeholder="请输入任务描述" :rows="3"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </span>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog title="任务详情" :visible.sync="viewDialogVisible" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="任务名称">{{ viewData.taskName }}</el-descriptions-item>
        <el-descriptions-item label="同步类型">
          <el-tag :type="viewData.syncType === 'INCREMENT' ? 'success' : 'primary'" size="small">
            {{ viewData.syncTypeText }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="源系统">{{ viewData.sourceSystem }}</el-descriptions-item>
        <el-descriptions-item label="目标系统">{{ viewData.targetSystem }}</el-descriptions-item>
        <el-descriptions-item label="记录数">{{ viewData.recordCount }}</el-descriptions-item>
        <el-descriptions-item label="成功数">
          <span style="color: var(--color-success);">{{ viewData.successCount }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="失败数">
          <span style="color: var(--color-danger);">{{ viewData.failCount }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(viewData.status)" size="small">{{ viewData.statusText }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ viewData.startTime }}</el-descriptions-item>
        <el-descriptions-item label="结束时间">{{ viewData.endTime }}</el-descriptions-item>
        <el-descriptions-item label="耗时">{{ viewData.duration }}</el-descriptions-item>
        <el-descriptions-item label="错误信息" :span="2" v-if="viewData.errorMsg">
          <span style="color: var(--color-danger);">{{ viewData.errorMsg }}</span>
        </el-descriptions-item>
      </el-descriptions>
      <span slot="footer" class="dialog-footer">
        <el-button @click="viewDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>

    <!-- 日志弹窗 -->
    <el-dialog title="同步日志" :visible.sync="logDialogVisible" width="900px">
      <el-table :data="logData" border style="width: 100%" max-height="400">
        <el-table-column prop="logTime" label="时间" width="160" class-name="time-text"></el-table-column>
        <el-table-column prop="level" label="级别" width="80">
          <template slot-scope="scope">
            <el-tag :type="getLogLevelType(scope.row.level)" size="mini">{{ scope.row.level }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="日志内容" min-width="400"></el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button @click="logDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'SyncTaskList',
  data() {
    return {
      searchForm: {
        taskName: '',
        syncType: '',
        sourceSystem: '',
        status: '',
        dateRange: []
      },
      tableData: [],
      selectedRows: [],
      loading: false,
      pagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0
      },
      dialogVisible: false,
      viewDialogVisible: false,
      logDialogVisible: false,
      form: {
        taskName: '',
        syncType: '',
        sourceSystem: '',
        targetSystem: '',
        scheduleType: 'MANUAL',
        description: ''
      },
      rules: {
        taskName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
        syncType: [{ required: true, message: '请选择同步类型', trigger: 'change' }],
        sourceSystem: [{ required: true, message: '请选择源系统', trigger: 'change' }]
      },
      viewData: {},
      logData: []
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    loadData() {
      this.loading = true
      setTimeout(() => {
        this.tableData = [
          { taskId: '1', taskName: '集团HR-组织数据同步', syncType: 'INCREMENT', syncTypeText: '增量', sourceSystem: '集团HR系统', targetSystem: '本地数据库', recordCount: 12, successCount: 12, failCount: 0, status: 'SUCCESS', statusText: '成功', startTime: '2026-04-21 09:00:00', endTime: '2026-04-21 09:00:15', duration: '15秒', errorMsg: '' },
          { taskId: '2', taskName: '集团HR-人员数据同步', syncType: 'INCREMENT', syncTypeText: '增量', sourceSystem: '集团HR系统', targetSystem: '本地数据库', recordCount: 8, successCount: 8, failCount: 0, status: 'SUCCESS', statusText: '成功', startTime: '2026-04-21 09:05:00', endTime: '2026-04-21 09:05:12', duration: '12秒', errorMsg: '' },
          { taskId: '3', taskName: '邮箱系统-邮箱回传', syncType: 'FULL', syncTypeText: '全量', sourceSystem: '邮箱系统', targetSystem: '本地数据库', recordCount: 156, successCount: 156, failCount: 0, status: 'SUCCESS', statusText: '成功', startTime: '2026-04-21 08:00:00', endTime: '2026-04-21 08:02:30', duration: '2分30秒', errorMsg: '' },
          { taskId: '4', taskName: '统一认证-账号回传', syncType: 'FULL', syncTypeText: '全量', sourceSystem: '统一认证', targetSystem: '本地数据库', recordCount: 145, successCount: 134, failCount: 11, status: 'FAILED', statusText: '失败', startTime: '2026-04-21 08:00:00', endTime: '2026-04-21 08:01:45', duration: '1分45秒', errorMsg: '部分记录账号生成失败，请检查人员信息' },
          { taskId: '5', taskName: '下游系统-OA同步', syncType: 'INCREMENT', syncTypeText: '增量', sourceSystem: '本地数据库', targetSystem: 'OA系统', recordCount: 5, successCount: 5, failCount: 0, status: 'RUNNING', statusText: '进行中', startTime: '2026-04-21 09:10:00', endTime: '-', duration: '-', errorMsg: '' }
        ]
        this.pagination.total = 5
        this.loading = false
      }, 500)
    },
    getStatusType(status) {
      const typeMap = { 'SUCCESS': 'success', 'FAILED': 'danger', 'RUNNING': 'warning', 'PENDING': 'info' }
      return typeMap[status] || ''
    },
    getLogLevelType(level) {
      const typeMap = { 'INFO': '', 'WARNING': 'warning', 'ERROR': 'danger' }
      return typeMap[level] || ''
    },
    handleSearch() { this.pagination.currentPage = 1; this.loadData() },
    handleReset() { this.searchForm = { taskName: '', syncType: '', sourceSystem: '', status: '', dateRange: [] }; this.handleSearch() },
    handleRefresh() { this.loadData() },
    handleSizeChange(val) { this.pagination.pageSize = val; this.loadData() },
    handleCurrentChange(val) { this.pagination.currentPage = val; this.loadData() },
    handleSelectionChange(val) { this.selectedRows = val },
    handleAddTask() {
      this.form = { taskName: '', syncType: '', sourceSystem: '', targetSystem: '', scheduleType: 'MANUAL', description: '' }
      this.dialogVisible = true
    },
    handleSyncNow() {
      if (this.selectedRows.length === 0) {
        this.$message.warning('请选择要同步的任务')
        return
      }
      this.$message.success('已触发同步任务')
    },
    handleBatchRetry() {
      if (this.selectedRows.length === 0) {
        this.$message.warning('请选择要重试的任务')
        return
      }
      this.$message.success('已触发批量重试')
    },
    handleSubmit() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.$message.success('任务创建成功')
          this.dialogVisible = false
          this.loadData()
        }
      })
    },
    handleView(row) { this.viewData = { ...row }; this.viewDialogVisible = true },
    handleRetry(row) { this.$message.success('已触发重试'); this.loadData() },
    handleViewLog(row) {
      this.logData = [
        { logTime: '2026-04-21 09:00:00.001', level: 'INFO', message: '任务开始执行' },
        { logTime: '2026-04-21 09:00:00.050', level: 'INFO', message: '连接源系统成功' },
        { logTime: '2026-04-21 09:00:00.100', level: 'INFO', message: '获取增量数据，共12条记录' },
        { logTime: '2026-04-21 09:00:01.000', level: 'INFO', message: '开始写入本地数据库' },
        { logTime: '2026-04-21 09:00:15.000', level: 'INFO', message: '任务执行完成，成功12条，失败0条' }
      ]
      this.logDialogVisible = true
    },
    handleDelete(row) {
      this.$confirm('确定要删除该任务吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
        .then(() => { this.$message.success('删除成功'); this.loadData() }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.sync-task-container { height: 100%; }
.search-container { background-color: var(--color-background); border-radius: var(--radius-md); padding: var(--spacing-lg); margin-bottom: var(--spacing-md); box-shadow: var(--shadow-level-1); }
.table-container { background-color: var(--color-background); border-radius: var(--radius-md); padding: var(--spacing-md); box-shadow: var(--shadow-level-1); }
.table-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--spacing-md); }
.toolbar-left { display: flex; gap: var(--spacing-sm); }
.pagination-container { margin-top: var(--spacing-md); text-align: right; }
</style>
