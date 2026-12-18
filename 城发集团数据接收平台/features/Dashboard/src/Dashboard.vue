<template>
  <div class="dashboard-container">
    <!-- 统计卡片区域 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-icon" style="background-color: rgba(82, 196, 26, 0.1);">
            <i class="el-icon-office-building" style="color: #52C41A;"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">128</div>
            <div class="stat-label">组织总数</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-icon" style="background-color: rgba(24, 144, 255, 0.1);">
            <i class="el-icon-user" style="color: #1890FF;"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">3,456</div>
            <div class="stat-label">人员总数</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-icon" style="background-color: rgba(250, 173, 20, 0.1);">
            <i class="el-icon-refresh" style="color: #FAAD14;"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">99.8%</div>
            <div class="stat-label">同步成功率</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-icon" style="background-color: rgba(188, 31, 28, 0.1);">
            <i class="el-icon-s-platform" style="color: #BC1F1C;"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">19</div>
            <div class="stat-label">下游系统</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :xs="24" :lg="16">
        <div class="card-container chart-card">
          <div class="card-header">
            <span class="card-title">同步趋势</span>
            <el-radio-group v-model="trendTimeRange" size="small">
              <el-radio-button label="week">近7天</el-radio-button>
              <el-radio-button label="month">近30天</el-radio-button>
            </el-radio-group>
          </div>
          <div class="chart-placeholder">同步数据量趋势图表区域</div>
        </div>
      </el-col>
      <el-col :xs="24" :lg="8">
        <div class="card-container chart-card">
          <div class="card-header">
            <span class="card-title">同步状态分布</span>
          </div>
          <div class="chart-placeholder">同步状态饼图区域</div>
        </div>
      </el-col>
    </el-row>

    <!-- 最新同步日志和告警信息 -->
    <el-row :gutter="16" class="table-row">
      <el-col :xs="24" :lg="12">
        <div class="card-container">
          <div class="card-header">
            <span class="card-title">最新同步日志</span>
            <el-button type="text" size="small" @click="goToSyncTask">查看更多</el-button>
          </div>
          <el-table :data="syncLogs" style="width: 100%" size="small">
            <el-table-column prop="taskName" label="任务名称" min-width="120"></el-table-column>
            <el-table-column prop="syncType" label="类型" width="70">
              <template slot-scope="scope">
                <el-tag :type="scope.row.syncType === '增量' ? 'success' : 'primary'" size="mini">
                  {{ scope.row.syncType }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="recordCount" label="记录数" width="70"></el-table-column>
            <el-table-column prop="status" label="状态" width="70">
              <template slot-scope="scope">
                <span :class="['status-tag', 'status-' + scope.row.status]">
                  {{ scope.row.statusText }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="syncTime" label="同步时间" width="140"></el-table-column>
          </el-table>
        </div>
      </el-col>
      <el-col :xs="24" :lg="12">
        <div class="card-container">
          <div class="card-header">
            <span class="card-title">最新告警</span>
            <el-button type="text" size="small" @click="goToMonitoring">查看更多</el-button>
          </div>
          <el-table :data="alerts" style="width: 100%" size="small">
            <el-table-column prop="alertType" label="告警类型" width="100"></el-table-column>
            <el-table-column prop="alertContent" label="告警内容" min-width="150"></el-table-column>
            <el-table-column prop="level" label="级别" width="70">
              <template slot-scope="scope">
                <el-tag :type="getAlertType(scope.row.level)" size="mini">
                  {{ scope.row.level }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="alertTime" label="告警时间" width="140"></el-table-column>
          </el-table>
        </div>
      </el-col>
    </el-row>

    <!-- 快捷入口 -->
    <el-row :gutter="16" class="quick-entry-row">
      <el-col :span="24">
        <div class="card-container">
          <div class="card-header">
            <span class="card-title">快捷入口</span>
          </div>
          <div class="quick-entry-list">
            <div class="quick-entry-item" @click="goToOrganization">
              <i class="el-icon-office-building quick-entry-icon" style="color: #52C41A;"></i>
              <span class="quick-entry-text">组织管理</span>
            </div>
            <div class="quick-entry-item" @click="goToPerson">
              <i class="el-icon-user quick-entry-icon" style="color: #1890FF;"></i>
              <span class="quick-entry-text">人员管理</span>
            </div>
            <div class="quick-entry-item" @click="goToSyncTask">
              <i class="el-icon-refresh quick-entry-icon" style="color: #FAAD14;"></i>
              <span class="quick-entry-text">同步任务</span>
            </div>
            <div class="quick-entry-item" @click="goToDownstreamSystem">
              <i class="el-icon-s-platform quick-entry-icon" style="color: #BC1F1C;"></i>
              <span class="quick-entry-text">下游系统</span>
            </div>
            <div class="quick-entry-item" @click="goToMonitoring">
              <i class="el-icon-s-data quick-entry-icon" style="color: #722ED1;"></i>
              <span class="quick-entry-text">监控大屏</span>
            </div>
            <div class="quick-entry-item" @click="goToPermission">
              <i class="el-icon-s-check quick-entry-icon" style="color: #EB2F96;"></i>
              <span class="quick-entry-text">权限管理</span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  name: 'Dashboard',
  data() {
    return {
      trendTimeRange: 'week',
      syncLogs: [
        { taskName: '组织数据同步', syncType: '增量', recordCount: 12, status: 'success', statusText: '成功', syncTime: '2026-04-21 09:15:00' },
        { taskName: '人员数据同步', syncType: '增量', recordCount: 8, status: 'success', statusText: '成功', syncTime: '2026-04-21 09:00:00' },
        { taskName: '邮箱回传同步', syncType: '全量', recordCount: 156, status: 'success', statusText: '成功', syncTime: '2026-04-21 08:00:00' },
        { taskName: '账号回传同步', syncType: '全量', recordCount: 145, status: 'warning', statusText: '部分失败', syncTime: '2026-04-21 08:00:00' },
        { taskName: '人员数据同步', syncType: '增量', recordCount: 5, status: 'success', statusText: '成功', syncTime: '2026-04-21 07:45:00' }
      ],
      alerts: [
        { alertType: '同步异常', alertContent: '账号回传同步任务失败11条记录', level: '警告', alertTime: '2026-04-21 08:05:23' },
        { alertType: '数据异常', alertContent: '检测到3条重复人员数据', level: '提示', alertTime: '2026-04-21 07:30:00' },
        { alertType: '接口异常', alertContent: '统一认证接口响应超时', level: '警告', alertTime: '2026-04-21 06:45:12' },
        { alertType: '同步延迟', alertContent: '同步延迟超过3分钟', level: '提示', alertTime: '2026-04-21 06:00:00' }
      ]
    }
  },
  methods: {
    getAlertType(level) {
      const typeMap = { '严重': 'danger', '警告': 'warning', '提示': 'info' }
      return typeMap[level] || 'info'
    },
    goToSyncTask() { this.$router.push('/sync-task') },
    goToMonitoring() { this.$router.push('/monitoring') },
    goToOrganization() { this.$router.push('/organization') },
    goToPerson() { this.$router.push('/person') },
    goToDownstreamSystem() { this.$router.push('/downstream-system') },
    goToPermission() { this.$router.push('/permission') }
  }
}
</script>

<style scoped>
.dashboard-container { padding: 0; }
.stat-row, .chart-row, .table-row, .quick-entry-row { margin-bottom: 16px; }
.stat-card { background-color: #fff; border-radius: 6px; padding: 24px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); display: flex; align-items: center; }
.stat-icon { width: 56px; height: 56px; border-radius: 6px; display: flex; align-items: center; justify-content: center; margin-right: 16px; font-size: 28px; }
.stat-content { flex: 1; }
.stat-value { font-size: 28px; font-weight: 700; color: #303133; }
.stat-label { font-size: 12px; color: #909399; margin-top: 4px; }
.card-container { background-color: #fff; border-radius: 6px; padding: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.card-title { font-size: 16px; font-weight: 700; color: #303133; }
.chart-placeholder { height: 260px; display: flex; align-items: center; justify-content: center; color: #C0C4CC; background-color: #F5F7FA; border-radius: 6px; }
.quick-entry-list { display: flex; gap: 24px; flex-wrap: wrap; }
.quick-entry-item { display: flex; flex-direction: column; align-items: center; cursor: pointer; padding: 16px; border-radius: 6px; transition: background-color 0.2s; min-width: 100px; }
.quick-entry-item:hover { background-color: #F2F2F6; }
.quick-entry-icon { font-size: 32px; margin-bottom: 8px; }
.quick-entry-text { font-size: 12px; color: #909399; }
.status-tag { padding: 2px 8px; border-radius: 4px; font-size: 12px; }
.status-success { color: #52C41A; }
.status-warning { color: #E6A23C; }
.status-danger { color: #BC1F1C; }
</style>
