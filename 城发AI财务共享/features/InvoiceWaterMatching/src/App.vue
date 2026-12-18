<template>
  <div class="invoice-matching-container">
    <!-- 顶部区域：筛选 + 统计 + 操作 -->
    <header class="page-header">
      <div class="header-left">
        <h1 class="page-title">
          <i class="el-icon-link"></i>
          发票 - 水单关联管理
        </h1>
      </div>
      <div class="header-filters">
        <el-input
          v-model="filters.searchText"
          placeholder="报销单号 / 发票号码 / 流水号"
          class="search-input"
          prefix-icon="el-icon-search"
          clearable
        />
        <el-select v-model="filters.department" placeholder="所属部门" clearable>
          <el-option label="全部部门" value="" />
          <el-option label="财务部" value="finance" />
          <el-option label="市场部" value="marketing" />
          <el-option label="技术部" value="tech" />
          <el-option label="行政部" value="admin" />
        </el-select>
        <el-date-picker
          v-model="filters.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="报销开始日期"
          end-placeholder="报销结束日期"
          value-format="YYYY-MM-DD"
        />
        <el-select v-model="filters.matchStatus" placeholder="匹配状态" clearable>
          <el-option label="全部状态" value="" />
          <el-option label="已自动匹配" value="auto" />
          <el-option label="待确认匹配" value="pending" />
          <el-option label="人工关联" value="manual" />
          <el-option label="未匹配" value="unmatched" />
        </el-select>
      </div>
      <div class="header-stats">
        <div class="stat-card">
          <span class="stat-value">{{ stats.totalInvoices }}</span>
          <span class="stat-label">总发票数</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ stats.totalWaterOrders }}</span>
          <span class="stat-label">总流水数</span>
        </div>
        <div class="stat-card success">
          <span class="stat-value">{{ stats.autoMatched }}</span>
          <span class="stat-label">已自动匹配</span>
        </div>
        <div class="stat-card warning">
          <span class="stat-value">{{ stats.pendingConfirm }}</span>
          <span class="stat-label">待确认</span>
        </div>
        <div class="stat-card danger">
          <span class="stat-value">{{ stats.unmatched }}</span>
          <span class="stat-label">未匹配</span>
        </div>
        <div class="stat-card info">
          <span class="stat-value">{{ stats.manualLinked }}</span>
          <span class="stat-label">人工关联</span>
        </div>
        <div class="stat-card highlight">
          <span class="stat-value">{{ stats.autoMatchRate }}%</span>
          <span class="stat-label">自动匹配率</span>
        </div>
      </div>
      <div class="header-actions">
        <el-button-group>
          <el-button type="primary" :disabled="!hasSelection" @click="handleBatchReMatch">
            <i class="el-icon-refresh"></i> 批量重匹配
          </el-button>
          <el-button :disabled="!hasSelection" @click="handleBatchCancel">
            <i class="el-icon-close"></i> 批量取消关联
          </el-button>
        </el-button-group>
        <el-button @click="handleExport">
          <i class="el-icon-download"></i> 导出关联明细
        </el-button>
        <el-button type="primary" plain @click="handleRefresh">
          <i class="el-icon-refresh-right"></i> 刷新数据
        </el-button>
      </div>
    </header>

    <!-- 快捷筛选 -->
    <div class="quick-filters">
      <el-tag
        v-for="tag in quickFilterTags"
        :key="tag.key"
        :type="activeQuickFilter === tag.key ? 'primary' : 'info'"
        class="quick-filter-tag"
        @click="handleQuickFilter(tag.key)"
      >
        {{ tag.label }}
      </el-tag>
    </div>

    <!-- 已匹配列表区域 -->
    <section class="matched-section">
      <div class="section-header">
        <h2 class="section-title">
          <span class="title-icon">✓</span>
          已匹配单据
          <span class="record-count">({{ matchedList.length }} 条)</span>
        </h2>
        <div class="section-legend">
          <span class="legend-item"><span class="dot success"></span>自动匹配・精准</span>
          <span class="legend-item"><span class="dot warning"></span>待确认匹配</span>
          <span class="legend-item"><span class="dot info"></span>人工关联</span>
        </div>
      </div>
      
      <el-table
        ref="matchedTable"
        :data="matchedList"
        border
        stripe
        :header-cell-style="{ background: 'var(--color-table-header-bg)', color: 'var(--color-text-primary)', fontWeight: 'var(--font-weight-medium)' }"
        :row-class-name="tableRowClassName"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
        class="matched-table"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column label="匹配状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small" class="status-tag">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="报销单信息" min-width="180">
          <template #default="{ row }">
            <div class="cell-primary">{{ row.expenseNo }}</div>
            <div class="cell-secondary">{{ row.expensePerson }} · {{ row.department }}</div>
          </template>
        </el-table-column>
        <el-table-column label="发票信息" min-width="200">
          <template #default="{ row }">
            <div class="cell-primary">{{ row.invoiceNo }}</div>
            <div class="cell-secondary">
              <span>¥{{ row.invoiceAmount }}</span>
              <span class="divider">|</span>
              <span>{{ row.invoiceDate }}</span>
            </div>
            <div class="cell-tertiary">{{ row.sellerName }}</div>
          </template>
        </el-table-column>
        <el-table-column label="流水信息" min-width="200">
          <template #default="{ row }">
            <div class="cell-primary">{{ row.waterNo }}</div>
            <div class="cell-secondary">
              <span>¥{{ row.waterAmount }}</span>
              <span class="divider">|</span>
              <span>{{ row.waterDate }}</span>
            </div>
            <div class="cell-tertiary">{{ row.waterSource }} · {{ row.payee }}</div>
          </template>
        </el-table-column>
        <el-table-column label="匹配得分" width="100" align="center">
          <template #default="{ row }">
            <div class="score-display" :class="getScoreClass(row.score)">
              {{ row.score }}分
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click.stop="handleViewDetail(row)">
              查看明细
            </el-button>
            <el-button type="text" size="small" @click.stop="handleReMatch(row)">
              重新匹配
            </el-button>
            <el-button 
              type="text" 
              size="small" 
              class="danger-text"
              @click.stop="handleCancelMatch(row)"
              :disabled="row.status === 'auto' && row.score >= 90"
            >
              取消关联
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <!-- 未匹配手工关联区域 -->
    <section class="unmatched-section">
      <div class="section-header">
        <h2 class="section-title">
          <span class="title-icon">⚡</span>
          未匹配单据手工关联
          <span class="record-count">({{ unmatchedInvoices.length }} 张发票 + {{ unmatchedWaterOrders.length }} 笔流水)</span>
        </h2>
      </div>
      
      <div class="unmatched-container">
        <!-- 左侧：未匹配发票 -->
        <div class="unmatched-panel left-panel">
          <div class="panel-header">
            <span class="panel-title">📄 未匹配发票</span>
            <el-input
              v-model="invoiceSearchText"
              placeholder="搜索发票号/销方"
              prefix-icon="el-icon-search"
              size="small"
              class="panel-search"
              clearable
            />
          </div>
          <el-table
            ref="unmatchedInvoiceTable"
            :data="filteredUnmatchedInvoices"
            border
            height="280"
            :header-cell-style="{ background: 'var(--color-table-header-bg)', color: 'var(--color-text-primary)', fontWeight: 'var(--font-weight-medium)' }"
            @selection-change="handleInvoiceSelectionChange"
            class="unmatched-table"
          >
            <el-table-column type="selection" width="40" align="center" />
            <el-table-column label="发票号码" min-width="130">
              <template #default="{ row }">
                <div class="cell-primary">{{ row.invoiceNo }}</div>
                <div class="cell-tertiary">{{ row.sellerName }}</div>
              </template>
            </el-table-column>
            <el-table-column label="金额" width="100" align="right">
              <template #default="{ row }">
                <span class="amount-text">¥{{ row.amount }}</span>
              </template>
            </el-table-column>
            <el-table-column label="开票日期" width="100" align="center">
              <template #default="{ row }">
                <span class="date-text">{{ row.invoiceDate }}</span>
              </template>
            </el-table-column>
            <el-table-column label="异常原因" width="120" align="center">
              <template #default="{ row }">
                <el-tag v-if="row.exception" type="danger" size="small" class="exception-tag">
                  {{ row.exception }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 中间：关联操作 -->
        <div class="action-center">
          <div class="action-content">
            <div class="selected-info">
              <div class="info-item">
                <i class="el-icon-document"></i>
                <span>已选发票: <strong>{{ selectedInvoices.length }}</strong> 张</span>
              </div>
              <div class="info-item">
                <i class="el-icon-tickets"></i>
                <span>已选流水: <strong>{{ selectedWaterOrders.length }}</strong> 笔</span>
              </div>
            </div>
            <el-button
              type="primary"
              size="large"
              class="link-button"
              :disabled="selectedInvoices.length === 0 || selectedWaterOrders.length === 0"
              @click="handleLink"
            >
              <i class="el-icon-link"></i>
              执行关联
            </el-button>
            <el-input
              v-model="linkRemark"
              type="textarea"
              placeholder="关联备注（选填，建议填写关联依据）"
              :rows="2"
              class="remark-input"
            />
            <p class="action-hint">
              请至少勾选 1 张发票 + 1 笔流水，即可执行关联
            </p>
          </div>
        </div>

        <!-- 右侧：未匹配流水 -->
        <div class="unmatched-panel right-panel">
          <div class="panel-header">
            <span class="panel-title">🏦 未匹配银行流水</span>
            <el-input
              v-model="waterSearchText"
              placeholder="搜索流水号/收款方"
              prefix-icon="el-icon-search"
              size="small"
              class="panel-search"
              clearable
            />
          </div>
          <el-table
            ref="unmatchedWaterTable"
            :data="filteredUnmatchedWaterOrders"
            border
            height="280"
            :header-cell-style="{ background: 'var(--color-table-header-bg)', color: 'var(--color-text-primary)', fontWeight: 'var(--font-weight-medium)' }"
            @selection-change="handleWaterSelectionChange"
            class="unmatched-table"
          >
            <el-table-column type="selection" width="40" align="center" />
            <el-table-column label="流水号" min-width="130">
              <template #default="{ row }">
                <div class="cell-primary">{{ row.waterNo }}</div>
                <div class="cell-tertiary">{{ row.payee }}</div>
              </template>
            </el-table-column>
            <el-table-column label="交易金额" width="100" align="right">
              <template #default="{ row }">
                <span class="amount-text">¥{{ row.amount }}</span>
              </template>
            </el-table-column>
            <el-table-column label="交易日期" width="100" align="center">
              <template #default="{ row }">
                <span class="date-text">{{ row.waterDate }}</span>
              </template>
            </el-table-column>
            <el-table-column label="来源" width="80" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="getSourceTagType(row.source)">
                  {{ row.source }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </section>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="关联明细"
      width="700px"
      :close-on-click-modal="false"
    >
      <div v-if="currentDetail" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="报销单号">{{ currentDetail.expenseNo }}</el-descriptions-item>
          <el-descriptions-item label="报销人">{{ currentDetail.expensePerson }}</el-descriptions-item>
          <el-descriptions-item label="发票号码">{{ currentDetail.invoiceNo }}</el-descriptions-item>
          <el-descriptions-item label="发票金额">¥{{ currentDetail.invoiceAmount }}</el-descriptions-item>
          <el-descriptions-item label="销方名称">{{ currentDetail.sellerName }}</el-descriptions-item>
          <el-descriptions-item label="开票日期">{{ currentDetail.invoiceDate }}</el-descriptions-item>
          <el-descriptions-item label="流水号">{{ currentDetail.waterNo }}</el-descriptions-item>
          <el-descriptions-item label="流水金额">¥{{ currentDetail.waterAmount }}</el-descriptions-item>
          <el-descriptions-item label="收款方">{{ currentDetail.payee }}</el-descriptions-item>
          <el-descriptions-item label="交易日期">{{ currentDetail.waterDate }}</el-descriptions-item>
          <el-descriptions-item label="匹配状态">
            <el-tag :type="getStatusTagType(currentDetail.status)" size="small">
              {{ getStatusLabel(currentDetail.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="匹配得分">
            <span class="score-display" :class="getScoreClass(currentDetail.score)">
              {{ currentDetail.score }}分
            </span>
          </el-descriptions-item>
        </el-descriptions>
        <div class="match-rules">
          <h4>匹配依据</h4>
          <ul>
            <li>金额精确匹配</li>
            <li>交易日期与开票日期相差 3 天内</li>
            <li>收款方与销方名称智能识别匹配</li>
          </ul>
        </div>
      </div>
    </el-dialog>

    <!-- 待确认匹配弹窗 -->
    <el-dialog
      v-model="confirmDialogVisible"
      title="高疑似匹配确认"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="confirm-content">
        <el-alert
          title="系统检测到以下高疑似匹配关系，请确认是否关联"
          type="warning"
          :closable="false"
          class="confirm-alert"
        />
        
        <div class="compare-container">
          <div class="compare-panel">
            <h4>📄 发票信息</h4>
            <p>{{ confirmData.invoiceNo }}</p>
            <p>金额：¥{{ confirmData.invoiceAmount }}</p>
            <p>销方：{{ confirmData.sellerName }}</p>
          </div>
          <div class="compare-arrow">
            <i class="el-icon-right"></i>
            <span>疑似匹配</span>
          </div>
          <div class="compare-panel">
            <h4>🏦 流水信息</h4>
            <p>{{ confirmData.waterNo }}</p>
            <p>金额：¥{{ confirmData.waterAmount }}</p>
            <p>收款方：{{ confirmData.payee }}</p>
          </div>
        </div>

        <div class="diff-info">
          <el-alert
            title="差异项"
            type="info"
            :description="confirmData.diffNote || '商户名称略有差异，建议人工确认'"
            :closable="false"
          />
        </div>

        <div class="score-info">
          匹配得分：<strong>{{ confirmData.score }}分</strong>（70-89 分为高疑似匹配）
        </div>
      </div>

      <template #footer>
        <el-button @click="handleCancelConfirm">取消，进入未匹配池</el-button>
        <el-button @click="handleViewMore">查看更多疑似匹配</el-button>
        <el-button type="primary" @click="handleConfirmMatch">确认关联</el-button>
      </template>
    </el-dialog>

    <!-- 取消关联原因弹窗 -->
    <el-dialog
      v-model="cancelDialogVisible"
      title="取消关联"
      width="450px"
      :close-on-click-modal="false"
    >
      <el-form :model="cancelForm" label-width="80px">
        <el-form-item label="取消原因">
          <el-input
            v-model="cancelForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入取消关联的原因（必填）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cancelDialogVisible = false">取消</el-button>
        <el-button type="primary" :disabled="!cancelForm.reason" @click="handleConfirmCancel">
          确认取消
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 筛选条件
const filters = reactive({
  searchText: '',
  department: '',
  dateRange: [],
  matchStatus: ''
})

// 统计数据
const stats = reactive({
  totalInvoices: 156,
  totalWaterOrders: 152,
  autoMatched: 138,
  pendingConfirm: 12,
  unmatched: 6,
  manualLinked: 18,
  autoMatchRate: 88.5
})

// 快捷筛选
const quickFilterTags = [
  { key: 'today', label: '今日未匹配' },
  { key: '3days', label: '3天内待确认' },
  { key: 'allManual', label: '全部人工关联单' }
]
const activeQuickFilter = ref('')

// 已匹配列表数据
const matchedList = ref([
  {
    id: 1,
    expenseNo: 'BX20260115001',
    expensePerson: '张明',
    department: '财务部',
    invoiceNo: 'FP20260115001',
    invoiceAmount: 3580.00,
    invoiceDate: '2026-01-15',
    sellerName: '北京星河科技有限公司',
    waterNo: 'LS20260117002',
    waterAmount: 3580.00,
    waterDate: '2026-01-17',
    payee: '北京星河科技有限公司',
    waterSource: '银行转账',
    status: 'auto',
    score: 95
  },
  {
    id: 2,
    expenseNo: 'BX20260114005',
    expensePerson: '李华',
    department: '市场部',
    invoiceNo: 'FP20260114008',
    invoiceAmount: 12600.00,
    invoiceDate: '2026-01-14',
    sellerName: '上海云智网络科技公司',
    waterNo: 'LS20260115003',
    waterAmount: 12600.00,
    waterDate: '2026-01-15',
    payee: '上海云智网络科技',
    waterSource: '银行转账',
    status: 'pending',
    score: 78
  },
  {
    id: 3,
    expenseNo: 'BX20260110003',
    expensePerson: '王芳',
    department: '技术部',
    invoiceNo: 'FP20260110012',
    invoiceAmount: 8900.00,
    invoiceDate: '2026-01-10',
    sellerName: '深圳创新互联有限公司',
    waterNo: 'LS20260112004',
    waterAmount: 8900.00,
    waterDate: '2026-01-12',
    payee: '深圳创新互联有限公司',
    waterSource: '微信支付',
    status: 'manual',
    score: 65
  },
  {
    id: 4,
    expenseNo: 'BX20260108007',
    expensePerson: '赵强',
    department: '行政部',
    invoiceNo: 'FP20260108015',
    invoiceAmount: 4500.00,
    invoiceDate: '2026-01-08',
    sellerName: '广州华誉办公用品公司',
    waterNo: 'LS20260109006',
    waterAmount: 4500.00,
    waterDate: '2026-01-09',
    payee: '广州华誉办公用品',
    waterSource: '支付宝',
    status: 'auto',
    score: 92
  },
  {
    id: 5,
    expenseNo: 'BX20260105009',
    expensePerson: '刘洋',
    department: '财务部',
    invoiceNo: 'FP20260105018',
    invoiceAmount: 2200.00,
    invoiceDate: '2026-01-05',
    sellerName: '杭州智能科技集团',
    waterNo: 'LS20260107010',
    waterAmount: 2200.00,
    waterDate: '2026-01-07',
    payee: '杭州智能科技集团',
    waterSource: '银行转账',
    status: 'auto',
    score: 97
  }
])

// 未匹配发票列表
const unmatchedInvoices = ref([
  { id: 101, invoiceNo: 'FP20260118020', amount: 5800.00, invoiceDate: '2026-01-18', sellerName: '上海明辉商贸公司', exception: '无匹配流水' },
  { id: 102, invoiceNo: 'FP20260118021', amount: 3200.00, invoiceDate: '2026-01-18', sellerName: '北京东方世纪', exception: '金额不符' },
  { id: 103, invoiceNo: 'FP20260117022', amount: 1560.00, invoiceDate: '2026-01-17', sellerName: '深圳科创电子', exception: null },
  { id: 104, invoiceNo: 'FP20260117023', amount: 8900.00, invoiceDate: '2026-01-17', sellerName: '广州天河软件园', exception: null },
  { id: 105, invoiceNo: 'FP20260116024', amount: 4200.00, invoiceDate: '2026-01-16', sellerName: '成都锦程科技', exception: '无唯一标识' }
])

// 未匹配流水列表
const unmatchedWaterOrders = ref([
  { id: 201, waterNo: 'LS20260118005', amount: 5850.00, waterDate: '2026-01-18', payee: '上海明辉商贸', source: '银行' },
  { id: 202, waterNo: 'LS20260118006', amount: 3200.00, waterDate: '2026-01-18', payee: '北京东方世纪科技', source: '银行' },
  { id: 203, waterNo: 'WX20260117008', amount: 1560.00, waterDate: '2026-01-17', payee: '深圳科创电子', source: '微信' },
  { id: 204, waterNo: 'ZFB20260117009', amount: 8900.00, waterDate: '2026-01-17', payee: '广州天河软件园', source: '支付宝' },
  { id: 205, waterNo: 'LS20260116011', amount: 4150.00, waterDate: '2026-01-16', payee: '成都锦程科技公司', source: '银行' }
])

// 搜索文本
const invoiceSearchText = ref('')
const waterSearchText = ref('')

// 选中的单据
const selectedInvoices = ref([])
const selectedWaterOrders = ref([])
const selectedRows = ref([])

// 关联备注
const linkRemark = ref('')

// 弹窗状态
const detailDialogVisible = ref(false)
const confirmDialogVisible = ref(false)
const cancelDialogVisible = ref(false)

// 当前详情
const currentDetail = ref(null)
const currentCancelRow = ref(null)

// 待确认数据
const confirmData = ref({
  invoiceNo: '',
  invoiceAmount: 0,
  sellerName: '',
  waterNo: '',
  waterAmount: 0,
  payee: '',
  score: 0,
  diffNote: ''
})

// 取消表单
const cancelForm = reactive({
  reason: ''
})

// 计算属性
const hasSelection = computed(() => selectedRows.value.length > 0)

const filteredUnmatchedInvoices = computed(() => {
  if (!invoiceSearchText.value) return unmatchedInvoices.value
  const keyword = invoiceSearchText.value.toLowerCase()
  return unmatchedInvoices.value.filter(item =>
    item.invoiceNo.toLowerCase().includes(keyword) ||
    item.sellerName.toLowerCase().includes(keyword)
  )
})

const filteredUnmatchedWaterOrders = computed(() => {
  if (!waterSearchText.value) return unmatchedWaterOrders.value
  const keyword = waterSearchText.value.toLowerCase()
  return unmatchedWaterOrders.value.filter(item =>
    item.waterNo.toLowerCase().includes(keyword) ||
    item.payee.toLowerCase().includes(keyword)
  )
})

// 方法
const getStatusTagType = (status) => {
  const typeMap = {
    auto: 'success',
    pending: 'warning',
    manual: '',
    unmatched: 'info'
  }
  return typeMap[status] || 'info'
}

const getStatusLabel = (status) => {
  const labelMap = {
    auto: '自动匹配・精准',
    pending: '待确认匹配',
    manual: '人工关联',
    unmatched: '未匹配'
  }
  return labelMap[status] || '未知'
}

const getScoreClass = (score) => {
  if (score >= 90) return 'score-high'
  if (score >= 70) return 'score-medium'
  return 'score-low'
}

const getSourceTagType = (source) => {
  const typeMap = {
    '银行': 'primary',
    '微信': 'success',
    '支付宝': 'warning'
  }
  return typeMap[source] || 'info'
}

const tableRowClassName = ({ row }) => {
  if (row.status === 'pending') return 'warning-row'
  return ''
}

const handleQuickFilter = (key) => {
  activeQuickFilter.value = activeQuickFilter.value === key ? '' : key
  ElMessage.info(`已切换快捷筛选：${quickFilterTags.find(t => t.key === key)?.label}`)
}

const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

const handleInvoiceSelectionChange = (selection) => {
  selectedInvoices.value = selection
}

const handleWaterSelectionChange = (selection) => {
  selectedWaterOrders.value = selection
}

const handleRowClick = (row) => {
  // 可以展开查看详情
}

const handleViewDetail = (row) => {
  currentDetail.value = row
  detailDialogVisible.value = true
}

const handleReMatch = (row) => {
  ElMessageBox.confirm('确定要对这条记录重新匹配吗？', '重新匹配', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    ElMessage.success('已触发重新匹配，请稍候...')
  }).catch(() => {})
}

const handleCancelMatch = (row) => {
  if (row.status === 'auto' && row.score >= 90) {
    ElMessage.warning('精准匹配记录不可随意取消关联')
    return
  }
  currentCancelRow.value = row
  cancelForm.reason = ''
  cancelDialogVisible.value = true
}

const handleConfirmCancel = () => {
  if (!cancelForm.reason) {
    ElMessage.warning('请填写取消原因')
    return
  }
  ElMessage.success('已取消关联，对应单据已推入未匹配池')
  cancelDialogVisible.value = false
  // 实际应该更新列表
}

const handleBatchReMatch = () => {
  ElMessageBox.confirm(`确定对选中的 ${selectedRows.value.length} 条记录重新匹配吗？`, '批量重匹配', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    ElMessage.success('已触发批量重匹配')
  }).catch(() => {})
}

const handleBatchCancel = () => {
  ElMessageBox.confirm(`确定取消选中的 ${selectedRows.value.length} 条关联吗？`, '批量取消', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('已批量取消关联')
  }).catch(() => {})
}

const handleExport = () => {
  ElMessage.info('正在导出关联明细...')
}

const handleRefresh = () => {
  ElMessage.success('数据已刷新')
}

const handleLink = () => {
  if (selectedInvoices.value.length === 0 || selectedWaterOrders.value.length === 0) {
    ElMessage.warning('请至少选择1张发票和1笔流水')
    return
  }
  
  // 如果是高疑似匹配，弹出确认框
  const hasPending = selectedInvoices.value.some(inv => {
    return selectedWaterOrders.value.some(water => {
      return Math.abs(inv.amount - water.amount) < 100
    })
  })
  
  if (hasPending) {
    // 模拟高疑似数据
    confirmData.value = {
      invoiceNo: selectedInvoices.value[0].invoiceNo,
      invoiceAmount: selectedInvoices.value[0].amount,
      sellerName: selectedInvoices.value[0].sellerName,
      waterNo: selectedWaterOrders.value[0].waterNo,
      waterAmount: selectedWaterOrders.value[0].amount,
      payee: selectedWaterOrders.value[0].payee,
      score: 78,
      diffNote: '商户名称略有差异'
    }
    confirmDialogVisible.value = true
  } else {
    ElMessageBox.confirm(
      `确定将 ${selectedInvoices.value.length} 张发票与 ${selectedWaterOrders.value.length} 笔流水关联吗？`,
      '确认关联',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' }
    ).then(() => {
      ElMessage.success('关联成功！')
      selectedInvoices.value = []
      selectedWaterOrders.value = []
      linkRemark.value = ''
    }).catch(() => {})
  }
}

const handleConfirmMatch = () => {
  ElMessage.success('已确认关联')
  confirmDialogVisible.value = false
}

const handleCancelConfirm = () => {
  ElMessage.info('已进入未匹配池')
  confirmDialogVisible.value = false
}

const handleViewMore = () => {
  ElMessage.info('显示更多疑似匹配...')
}
</script>

<style>
@import url('./styles/design-tokens.css');

.invoice-matching-container {
  min-height: 100vh;
  padding: var(--spacing-md);
  background: var(--color-background-gray);
}

/* 页面头部 */
.page-header {
  background: var(--color-background);
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-level-1);
}

.header-left {
  margin-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--color-border-light);
  padding-bottom: var(--spacing-md);
}

.page-title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-primary);
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.page-title i {
  color: var(--color-primary);
  font-size: 24px;
}

.header-filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.search-input {
  width: 260px;
}

.header-stats {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.stat-card {
  flex: 1;
  min-width: 100px;
  background: var(--color-background-gray);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  text-align: center;
  border-left: 3px solid var(--color-border);
  transition: all 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-level-2);
}

.stat-card.success {
  border-left-color: var(--color-success);
}
.stat-card.warning {
  border-left-color: var(--color-warning);
}
.stat-card.danger {
  border-left-color: var(--color-danger);
}
.stat-card.info {
  border-left-color: var(--color-info);
}
.stat-card.highlight {
  border-left-color: var(--color-primary);
  background: rgba(188, 31, 28, 0.08);
}

.stat-value {
  display: block;
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-primary);
}

.stat-card.highlight .stat-value {
  color: var(--color-primary);
}

.stat-label {
  display: block;
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
  margin-top: var(--spacing-xs);
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
}

/* 快捷筛选 */
.quick-filters {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
}

.quick-filter-tag {
  cursor: pointer;
  padding: 6px 16px;
  transition: all 0.2s;
}

.quick-filter-tag:hover {
  transform: translateY(-1px);
}

/* 区域通用样式 */
.matched-section,
.unmatched-section {
  background: var(--color-background);
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-level-1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}

.section-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-primary);
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.title-icon {
  font-size: 20px;
}

.record-count {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  font-weight: var(--font-weight-normal);
}

.section-legend {
  display: flex;
  gap: var(--spacing-lg);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.legend-item .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend-item .dot.success {
  background: var(--color-success);
}
.legend-item .dot.warning {
  background: var(--color-warning);
}
.legend-item .dot.info {
  background: var(--color-info);
}

/* 表格样式 */
.matched-table {
  margin-bottom: var(--spacing-md);
}

.matched-table .el-table__row {
  cursor: pointer;
}

.matched-table .warning-row {
  background-color: var(--color-warning-bg) !important;
}

.status-tag {
  font-weight: var(--font-weight-medium);
}

.cell-primary {
  font-weight: var(--font-weight-medium);
  color: var(--color-text-primary);
}

.cell-secondary {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-top: 2px;
}

.cell-secondary .divider {
  margin: 0 var(--spacing-xs);
  color: var(--color-border);
}

.cell-tertiary {
  font-size: var(--font-size-xs);
  color: var(--color-text-placeholder);
  margin-top: 2px;
}

.score-display {
  font-weight: var(--font-weight-bold);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.score-display.score-high {
  background: var(--color-success-bg);
  color: var(--color-success);
}

.score-display.score-medium {
  background: var(--color-warning-bg);
  color: var(--color-warning);
}

.score-display.score-low {
  background: var(--color-background-gray);
  color: var(--color-text-secondary);
}

.danger-text {
  color: var(--color-danger) !important;
}

/* 未匹配区域 */
.unmatched-container {
  display: flex;
  gap: var(--spacing-md);
  min-height: 320px;
}

.unmatched-panel {
  flex: 1;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-table-header-bg);
  border-bottom: 1px solid var(--color-border);
}

.panel-title {
  font-weight: var(--font-weight-medium);
  color: var(--color-text-primary);
}

.panel-search {
  width: 180px;
}

.unmatched-table .el-table__body-wrapper {
  overflow-y: auto;
}

.amount-text {
  font-weight: var(--font-weight-bold);
  color: var(--color-primary);
}

.date-text {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.exception-tag {
  font-size: var(--font-size-xs);
}

/* 中间操作区 */
.action-center {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-width: 200px;
  padding: var(--spacing-md);
}

.action-content {
  position: sticky;
  top: 50%;
  transform: translateY(-50%);
  text-align: center;
}

.selected-info {
  margin-bottom: var(--spacing-md);
}

.info-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-xs);
  margin-bottom: var(--spacing-sm);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.info-item i {
  font-size: 16px;
}

.info-item strong {
  color: var(--color-primary);
  font-size: var(--font-size-lg);
}

.link-button {
  width: 140px;
  height: 50px;
  font-size: var(--font-size-lg);
  margin-bottom: var(--spacing-md);
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%);
  border: none;
  border-radius: 25px;
  box-shadow: 0 4px 12px rgba(188, 31, 28, 0.3);
  transition: all 0.3s;
}

.link-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(188, 31, 28, 0.4);
}

.link-button:disabled {
  background: var(--color-button-disabled);
  box-shadow: none;
}

.remark-input {
  margin-bottom: var(--spacing-sm);
}

.action-hint {
  font-size: var(--font-size-xs);
  color: var(--color-text-placeholder);
}

/* 详情弹窗 */
.detail-content {
  padding: var(--spacing-md);
}

.match-rules {
  margin-top: var(--spacing-lg);
  padding: var(--spacing-md);
  background: var(--color-background-gray);
  border-radius: var(--radius-md);
}

.match-rules h4 {
  margin-bottom: var(--spacing-sm);
  color: var(--color-text-primary);
}

.match-rules ul {
  list-style: none;
  padding: 0;
}

.match-rules li {
  padding: var(--spacing-xs) 0;
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.match-rules li::before {
  content: "✓ ";
  color: var(--color-success);
  margin-right: var(--spacing-xs);
}

/* 确认弹窗 */
.confirm-alert {
  margin-bottom: var(--spacing-md);
}

.compare-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: var(--spacing-lg) 0;
}

.compare-panel {
  flex: 1;
  padding: var(--spacing-md);
  background: var(--color-background-gray);
  border-radius: var(--radius-md);
}

.compare-panel h4 {
  margin-bottom: var(--spacing-sm);
  color: var(--color-text-primary);
}

.compare-panel p {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin: var(--spacing-xs) 0;
}

.compare-arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 var(--spacing-md);
  color: var(--color-warning);
}

.compare-arrow i {
  font-size: 24px;
}

.compare-arrow span {
  font-size: var(--font-size-xs);
  margin-top: var(--spacing-xs);
}

.diff-info {
  margin-bottom: var(--spacing-md);
}

.score-info {
  text-align: center;
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
}

.score-info strong {
  color: var(--color-warning);
  font-size: var(--font-size-lg);
}

/* Element Plus 覆盖 */
.el-table {
  --el-table-border-color: var(--color-border);
  --el-table-header-bg-color: var(--color-table-header-bg);
}

.el-table--striped .el-table__body tr.el-table__row--striped td {
  background: var(--color-background-gray);
}

.el-input__wrapper {
  border-radius: var(--radius-md);
}

.el-button {
  border-radius: var(--radius-md);
}

.el-tag {
  border-radius: var(--radius-sm);
}
</style>
