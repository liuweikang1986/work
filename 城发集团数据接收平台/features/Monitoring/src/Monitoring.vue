<template>
  <div class="monitoring-container">
    <!-- 统计概览 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-value" style="color: #52C41A;">99.8%</div>
          <div class="stat-label">今日同步成功率</div>
          <div class="stat-trend up"><i class="el-icon-top"></i> +0.2%</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-value">2分15秒</div>
          <div class="stat-label">平均同步延迟</div>
          <div class="stat-trend normal"><i class="el-icon-minus"></i> 正常</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-value">1,234</div>
          <div class="stat-label">今日API调用量</div>
          <div class="stat-trend up"><i class="el-icon-top"></i> +15%</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-value">45ms</div>
          <div class="stat-label">平均响应时间</div>
          <div class="stat-trend down"><i class="el-icon-bottom"></i> -5ms</div>
        </div>
      </el-col>
    </el-row>

    <!-- 实时监控 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :span="24">
        <div class="card-container">
          <div class="card-header">
            <span class="card-title">实时监控</span>
            <el-radio-group v-model="timeRange" size="small">
              <el-radio-button label="1h">1小时</el-radio-button>
              <el-radio-button label="6h">6小时</el-radio-button>
              <el-radio-button label="24h">24小时</el-radio-button>
            </el-radio-group>
          </div>
          <div class="monitoring-grid">
            <div class="monitor-item">
              <div class="monitor-label">组织同步</div>
              <div class="monitor-value success">进行中</div>
              <div class="monitor-count">12条/分钟</div>
            </div>
            <div class="monitor-item">
              <div class="monitor-label">人员同步</div>
              <div class="monitor-value success">进行中</div>
              <div class="monitor-count">8条/分钟</div>
            </div>
            <div class="monitor-item">
              <div class="monitor-label">邮箱回传</div>
              <div class="monitor-value success">正常</div>
              <div class="monitor-count">156条/小时</div>
            </div>
            <div class="monitor-item">
              <div class="monitor-label">账号回传</div>
              <div class="monitor-value warning">异常</div>
              <div class="monitor-count">11条失败</div>
            </div>
            <div class="monitor-item">
              <div class="monitor-label">OA同步</div>
              <div class="monitor-value success">正常</div>
              <div class="monitor-count">5条/分钟</div>
            </div>
            <div class="monitor-item">
              <div class="monitor-label">财务同步</div>
              <div class="monitor-value success">正常</div>
              <div class="monitor-count">3条/分钟</div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :xs="24" :lg="12">
        <div class="card-container">
          <div class="card-title">同步趋势</div>
          <div class="chart-placeholder">同步数据量趋势图表区域</div>
        </div>
      </el-col>
      <el-col :xs="24" :lg="12">
        <div class="card-container">
          <div class="card-title">API调用趋势</div>
          <div class="chart-placeholder">API调用量趋势图表区域</div>
        </div>
      </el-col>
    </el-row>

    <!-- 告警列表 -->
    <el-row :gutter="16" class="table-row">
      <el-col :span="24">
        <div class="card-container">
          <div class="card-header">
            <span class="card-title">实时告警</span>
            <el-badge :value="alertCount" class="item">
              <el-button size="small">全部告警</el-button>
            </el-badge>
          </div>
          <el-table :data="alertList" border style="width: 100%">
            <el-table-column prop="alertTime" label="告警时间" width="160"></el-table-column>
            <el-table-column prop="alertType" label="告警类型" width="120"></el-table-column>
            <el-table-column prop="alertSource" label="告警来源" width="120"></el-table-column>
            <el-table-column prop="alertContent" label="告警内容" min-width="200"></el-table-column>
            <el-table-column prop="level" label="级别" width="80" align="center">
              <template slot-scope="scope">
                <el-tag :type="getAlertType(scope.row.level)" size="small">{{ scope.row.level }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100" align="center">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'RESOLVED' ? 'success' : 'warning'" size="small">{{ scope.row.statusText }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" align="center">
              <template slot-scope="scope">
                <el-button type="text" size="small" @click="handleAlertDetail(scope.row)">详情</el-button>
                <el-button type="text" size="small" @click="handleAlertResolve(scope.row)" v-if="scope.row.status !== 'RESOLVED'">处理</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  name: 'Monitoring',
  data() {
    return {
      timeRange: '1h',
      alertCount: 3,
      alertList: [
        { alertId: '1', alertTime: '2026-04-21 08:05:23', alertType: '同步异常', alertSource: '账号回传任务', alertContent: '账号回传同步任务失败11条记录，请检查人员信息完整性', level: '警告', status: 'RESOLVED', statusText: '已处理' },
        { alertId: '2', alertTime: '2026-04-21 07:30:00', alertType: '数据异常', alertSource: '数据质量检测', alertContent: '检测到3条重复人员数据，请核实处理', level: '提示', status: 'PENDING', statusText: '待处理' },
        { alertId: '3', alertTime: '2026-04-21 06:45:12', alertType: '接口异常', alertSource: '统一认证接口', alertContent: '统一认证接口响应超时(5000ms)，已自动重试', level: '警告', status: 'PENDING', statusText: '待处理' },
        { alertId: '4', alertTime: '2026-04-21 06:00:00', alertType: '同步延迟', alertSource: '同步监控', alertContent: '同步延迟超过3分钟，当前延迟2分15秒', level: '提示', status: 'RESOLVED', statusText: '已处理' }
      ]
    }
  },
  methods: {
    getAlertType(level) {
      const typeMap = { '严重': 'danger', '警告': 'warning', '提示': 'info' }
      return typeMap[level] || 'info'
    },
    handleAlertDetail(row) { this.$message.info('告警详情查看功能开发中') },
    handleAlertResolve(row) { this.$message.success('告警已标记为已处理'); row.status = 'RESOLVED'; row.statusText = '已处理' }
  }
}
</script>

<style scoped>
.monitoring-container { padding: 0; }
.stat-row, .chart-row, .table-row { margin-bottom: 16px; }
.stat-card { background-color: #fff; border-radius: 6px; padding: 24px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); text-align: center; }
.stat-value { font-size: 32px; font-weight: 700; color: #303133; }
.stat-label { font-size: 12px; color: #909399; margin-top: 8px; }
.stat-trend { font-size: 12px; margin-top: 4px; }
.stat-trend.up { color: #52C41A; }
.stat-trend.down { color: #52C41A; }
.stat-trend.normal { color: #909399; }
.card-container { background-color: #fff; border-radius: 6px; padding: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.card-title { font-size: 16px; font-weight: 700; color: #303133; margin-bottom: 16px; }
.monitoring-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 16px; }
.monitor-item { background-color: #F2F2F6; border-radius: 6px; padding: 16px; text-align: center; }
.monitor-label { font-size: 12px; color: #909399; margin-bottom: 8px; }
.monitor-value { font-size: 16px; font-weight: 700; }
.monitor-value.success { color: #52C41A; }
.monitor-value.warning { color: #E6A23C; }
.monitor-value.danger { color: #BC1F1C; }
.monitor-count { font-size: 12px; color: #909399; margin-top: 4px; }
.chart-placeholder { height: 250px; display: flex; align-items: center; justify-content: center; color: #C0C4CC; background-color: #F5F7FA; border-radius: 6px; }
</style>
