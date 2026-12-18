<template>
  <div class="system-container">
    <div class="search-container">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="系统名称">
          <el-input v-model="searchForm.systemName" placeholder="请输入系统名称" clearable></el-input>
        </el-form-item>
        <el-form-item label="系统类型">
          <el-select v-model="searchForm.systemType" placeholder="请选择" clearable>
            <el-option label="内部系统" value="INTERNAL"></el-option>
            <el-option label="外部系统" value="EXTERNAL"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option label="启用" value="ACTIVE"></el-option>
            <el-option label="停用" value="INACTIVE"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch"><i class="el-icon-search"></i> 查询</el-button>
          <el-button @click="handleReset"><i class="el-icon-refresh"></i> 重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="table-container">
      <div class="table-toolbar">
        <div class="toolbar-left">
          <el-button type="primary" @click="handleAdd"><i class="el-icon-plus"></i> 注册系统</el-button>
        </div>
        <el-button icon="el-icon-refresh" circle @click="handleRefresh"></el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe style="width: 100%">
        <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
        <el-table-column prop="systemName" label="系统名称" min-width="150"></el-table-column>
        <el-table-column prop="systemCode" label="系统编码" width="120"></el-table-column>
        <el-table-column prop="systemType" label="系统类型" width="100" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.systemType === 'INTERNAL' ? 'success' : 'warning'" size="small">{{ scope.row.systemTypeText }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="contactPerson" label="联系人" width="100"></el-table-column>
        <el-table-column prop="contactPhone" label="联系电话" width="130"></el-table-column>
        <el-table-column prop="apiCallCount" label="日调用量" width="100" align="center"></el-table-column>
        <el-table-column prop="lastCallTime" label="最后调用" width="160" class-name="time-text"></el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template slot-scope="scope">
            <el-switch v-model="scope.row.status" active-value="ACTIVE" inactive-value="INACTIVE" @change="handleStatusChange(scope.row)"></el-switch>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="handleView(scope.row)">查看</el-button>
            <el-button type="text" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="text" size="small" @click="handleConfig(scope.row)">配置</el-button>
            <el-button type="text" size="small" @click="handleApiKey(scope.row)" style="color: var(--color-warning);">密钥</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="pagination.currentPage" :page-sizes="[10, 20, 50]" :page-size="pagination.pageSize" layout="total, sizes, prev, pager, next, jumper" :total="pagination.total"></el-pagination>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="550px" :close-on-click-modal="false">
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="系统名称" prop="systemName">
          <el-input v-model="form.systemName" placeholder="请输入系统名称"></el-input>
        </el-form-item>
        <el-form-item label="系统编码" prop="systemCode">
          <el-input v-model="form.systemCode" placeholder="请输入系统编码"></el-input>
        </el-form-item>
        <el-form-item label="系统类型" prop="systemType">
          <el-select v-model="form.systemType" placeholder="请选择" style="width: 100%;">
            <el-option label="内部系统" value="INTERNAL"></el-option>
            <el-option label="外部系统" value="EXTERNAL"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="联系人" prop="contactPerson">
          <el-input v-model="form.contactPerson" placeholder="请输入联系人"></el-input>
        </el-form-item>
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="form.contactPhone" placeholder="请输入联系电话"></el-input>
        </el-form-item>
        <el-form-item label="回调地址" prop="callbackUrl">
          <el-input v-model="form.callbackUrl" placeholder="请输入回调地址"></el-input>
        </el-form-item>
        <el-form-item label="备注">
          <el-input type="textarea" v-model="form.remark" placeholder="请输入备注" :rows="3"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </span>
    </el-dialog>

    <!-- API密钥弹窗 -->
    <el-dialog title="API密钥管理" :visible.sync="apiKeyDialogVisible" width="500px">
      <el-form label-width="100px">
        <el-form-item label="API Key">
          <el-input v-model="apiKeyData.apiKey" readonly>
            <template slot="append"><el-button @click="handleCopy(apiKeyData.apiKey)">复制</el-button></template>
          </el-input>
        </el-form-item>
        <el-form-item label="API Secret">
          <el-input v-model="apiKeyData.apiSecret" readonly show-password>
            <template slot="append"><el-button @click="handleCopy(apiKeyData.apiSecret)">复制</el-button></template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-alert title="请妥善保管密钥信息，泄露后请及时重置" type="warning" :closable="false"></el-alert>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleResetKey">重置密钥</el-button>
        <el-button type="primary" @click="apiKeyDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'DownstreamSystemList',
  data() {
    return {
      searchForm: { systemName: '', systemType: '', status: '' },
      tableData: [], loading: false,
      pagination: { currentPage: 1, pageSize: 10, total: 0 },
      dialogVisible: false, apiKeyDialogVisible: false,
      dialogTitle: '注册系统',
      form: { systemName: '', systemCode: '', systemType: '', contactPerson: '', contactPhone: '', callbackUrl: '', remark: '' },
      rules: {
        systemName: [{ required: true, message: '请输入系统名称', trigger: 'blur' }],
        systemCode: [{ required: true, message: '请输入系统编码', trigger: 'blur' }],
        systemType: [{ required: true, message: '请选择系统类型', trigger: 'change' }]
      },
      apiKeyData: { apiKey: 'ak_8f7s9d8f7s9d8f7s9d8f7s9d8f7', apiSecret: 'sk_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6' }
    }
  },
  created() { this.loadData() },
  methods: {
    loadData() {
      this.loading = true
      setTimeout(() => {
        this.tableData = [
          { systemId: '1', systemName: 'OA协同办公系统', systemCode: 'OA_SYSTEM', systemType: 'INTERNAL', systemTypeText: '内部系统', contactPerson: '张工', contactPhone: '138****1234', apiCallCount: 1560, lastCallTime: '2026-04-21 09:15:00', status: 'ACTIVE' },
          { systemId: '2', systemName: '财务共享系统', systemCode: 'FIN_SYSTEM', systemType: 'INTERNAL', systemTypeText: '内部系统', contactPerson: '李工', contactPhone: '139****5678', apiCallCount: 890, lastCallTime: '2026-04-21 09:10:00', status: 'ACTIVE' },
          { systemId: '3', systemName: '智慧园区系统', systemCode: 'PARK_SYSTEM', systemType: 'EXTERNAL', systemTypeText: '外部系统', contactPerson: '王工', contactPhone: '137****9012', apiCallCount: 456, lastCallTime: '2026-04-21 08:50:00', status: 'ACTIVE' },
          { systemId: '4', systemName: '统一消息平台', systemCode: 'MSG_SYSTEM', systemType: 'INTERNAL', systemTypeText: '内部系统', contactPerson: '赵工', contactPhone: '136****3456', apiCallCount: 2100, lastCallTime: '2026-04-21 09:14:00', status: 'INACTIVE' }
        ]
        this.pagination.total = 4
        this.loading = false
      }, 500)
    },
    handleSearch() { this.pagination.currentPage = 1; this.loadData() },
    handleReset() { this.searchForm = { systemName: '', systemType: '', status: '' }; this.handleSearch() },
    handleRefresh() { this.loadData() },
    handleSizeChange(val) { this.pagination.pageSize = val; this.loadData() },
    handleCurrentChange(val) { this.pagination.currentPage = val; this.loadData() },
    handleStatusChange(row) { this.$message.success(`状态已更新为${row.status === 'ACTIVE' ? '启用' : '停用'}`) },
    handleAdd() { this.dialogTitle = '注册系统'; this.form = { systemName: '', systemCode: '', systemType: '', contactPerson: '', contactPhone: '', callbackUrl: '', remark: '' }; this.dialogVisible = true },
    handleEdit(row) { this.dialogTitle = '编辑系统'; this.form = { ...row }; this.dialogVisible = true },
    handleView(row) { this.$message.info('查看详情功能开发中') },
    handleConfig(row) { this.$message.info('数据范围配置功能开发中') },
    handleApiKey(row) { this.apiKeyDialogVisible = true },
    handleSubmit() {
      this.$refs.form.validate(valid => {
        if (valid) { this.$message.success(this.dialogTitle + '成功'); this.dialogVisible = false; this.loadData() }
      })
    },
    handleCopy(text) { navigator.clipboard.writeText(text); this.$message.success('已复制到剪贴板') },
    handleResetKey() { this.$confirm('确定要重置密钥吗？', '提示', { type: 'warning' }).then(() => { this.$message.success('密钥已重置'); this.apiKeyDialogVisible = false }).catch(() => {}) }
  }
}
</script>

<style scoped>
.system-container { height: 100%; }
.search-container { background-color: var(--color-background); border-radius: var(--radius-md); padding: var(--spacing-lg); margin-bottom: var(--spacing-md); box-shadow: var(--shadow-level-1); }
.table-container { background-color: var(--color-background); border-radius: var(--radius-md); padding: var(--spacing-md); box-shadow: var(--shadow-level-1); }
.table-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--spacing-md); }
.pagination-container { margin-top: var(--spacing-md); text-align: right; }
</style>
