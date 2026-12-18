<template>
  <div class="organization-container">
    <!-- 搜索区域 -->
    <div class="search-container">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="组织编码">
          <el-input v-model="searchForm.orgCode" placeholder="请输入组织编码" clearable></el-input>
        </el-form-item>
        <el-form-item label="组织名称">
          <el-input v-model="searchForm.orgName" placeholder="请输入组织名称" clearable></el-input>
        </el-form-item>
        <el-form-item label="组织类型">
          <el-select v-model="searchForm.orgType" placeholder="请选择" clearable>
            <el-option label="部门" value="DEPT"></el-option>
            <el-option label="子公司" value="COMPANY"></el-option>
            <el-option label="虚拟组织" value="VIRTUAL"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option label="有效" value="ACTIVE"></el-option>
            <el-option label="无效" value="INACTIVE"></el-option>
          </el-select>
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
          <el-button type="primary" @click="handleAdd">
            <i class="el-icon-plus"></i> 新增组织
          </el-button>
          <el-button type="success" @click="handleImport">
            <i class="el-icon-upload2"></i> 导入
          </el-button>
          <el-button @click="handleExport">
            <i class="el-icon-download"></i> 导出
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
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
        <el-table-column prop="orgCode" label="组织编码" width="120"></el-table-column>
        <el-table-column prop="orgName" label="组织名称" min-width="180"></el-table-column>
        <el-table-column prop="groupOrgId" label="集团组织ID" width="140" show-overflow-tooltip></el-table-column>
        <el-table-column prop="orgType" label="组织类型" width="100">
          <template slot-scope="scope">
            <el-tag :type="getOrgTypeTag(scope.row.orgType)" size="small">
              {{ scope.row.orgTypeText }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="orgLevel" label="层级" width="60" align="center"></el-table-column>
        <el-table-column prop="parentOrgName" label="上级组织" width="150" show-overflow-tooltip></el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template slot-scope="scope">
            <el-switch
              v-model="scope.row.status"
              active-value="ACTIVE"
              inactive-value="INACTIVE"
              @change="handleStatusChange(scope.row)"
            ></el-switch>
          </template>
        </el-table-column>
        <el-table-column prop="effectiveDate" label="生效日期" width="120" class-name="time-text"></el-table-column>
        <el-table-column prop="updateTime" label="更新时间" width="160" class-name="time-text"></el-table-column>
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="handleView(scope.row)">查看</el-button>
            <el-button type="text" size="small" @click="handleEdit(scope.row)">编辑</el-button>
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

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="组织编码" prop="orgCode">
          <el-input v-model="form.orgCode" placeholder="请输入组织编码"></el-input>
        </el-form-item>
        <el-form-item label="组织名称" prop="orgName">
          <el-input v-model="form.orgName" placeholder="请输入组织名称"></el-input>
        </el-form-item>
        <el-form-item label="集团组织ID" prop="groupOrgId">
          <el-input v-model="form.groupOrgId" placeholder="请输入集团组织ID"></el-input>
        </el-form-item>
        <el-form-item label="上级组织" prop="parentOrgId">
          <el-cascader
            v-model="form.parentOrgId"
            :options="orgTreeData"
            :props="{ checkStrictly: true, label: 'orgName', value: 'orgId' }"
            placeholder="请选择上级组织"
            clearable
            style="width: 100%;"
          ></el-cascader>
        </el-form-item>
        <el-form-item label="组织类型" prop="orgType">
          <el-select v-model="form.orgType" placeholder="请选择组织类型" style="width: 100%;">
            <el-option label="部门" value="DEPT"></el-option>
            <el-option label="子公司" value="COMPANY"></el-option>
            <el-option label="虚拟组织" value="VIRTUAL"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="组织层级" prop="orgLevel">
          <el-input-number v-model="form.orgLevel" :min="1" :max="10" style="width: 100%;"></el-input-number>
        </el-form-item>
        <el-form-item label="生效日期" prop="effectiveDate">
          <el-date-picker
            v-model="form.effectiveDate"
            type="date"
            placeholder="请选择生效日期"
            style="width: 100%;"
            value-format="yyyy-MM-dd"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="ACTIVE">有效</el-radio>
            <el-radio label="INACTIVE">无效</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </span>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog title="组织详情" :visible.sync="viewDialogVisible" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="组织编码">{{ viewData.orgCode }}</el-descriptions-item>
        <el-descriptions-item label="组织名称">{{ viewData.orgName }}</el-descriptions-item>
        <el-descriptions-item label="集团组织ID">{{ viewData.groupOrgId }}</el-descriptions-item>
        <el-descriptions-item label="组织类型">
          <el-tag :type="getOrgTypeTag(viewData.orgType)" size="small">{{ viewData.orgTypeText }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="组织层级">{{ viewData.orgLevel }}</el-descriptions-item>
        <el-descriptions-item label="上级组织">{{ viewData.parentOrgName }}</el-descriptions-item>
        <el-descriptions-item label="生效日期">{{ viewData.effectiveDate }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ viewData.status === 'ACTIVE' ? '有效' : '无效' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ viewData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ viewData.updateTime }}</el-descriptions-item>
      </el-descriptions>
      <span slot="footer" class="dialog-footer">
        <el-button @click="viewDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'OrganizationList',
  data() {
    return {
      searchForm: {
        orgCode: '',
        orgName: '',
        orgType: '',
        status: ''
      },
      tableData: [],
      loading: false,
      pagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0
      },
      dialogVisible: false,
      viewDialogVisible: false,
      dialogTitle: '新增组织',
      form: {
        orgId: '',
        orgCode: '',
        orgName: '',
        groupOrgId: '',
        parentOrgId: '',
        orgType: '',
        orgLevel: 1,
        effectiveDate: '',
        status: 'ACTIVE'
      },
      rules: {
        orgCode: [{ required: true, message: '请输入组织编码', trigger: 'blur' }],
        orgName: [{ required: true, message: '请输入组织名称', trigger: 'blur' }],
        orgType: [{ required: true, message: '请选择组织类型', trigger: 'change' }]
      },
      viewData: {},
      orgTreeData: [
        { orgId: '1', orgName: '集团总部', children: [
          { orgId: '1-1', orgName: '人力资源部' },
          { orgId: '1-2', orgName: '财务部' }
        ]},
        { orgId: '2', orgName: '子公司A' }
      ]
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
          { orgId: '1', orgCode: 'ORG001', orgName: '集团总部', groupOrgId: 'G001', orgType: 'COMPANY', orgTypeText: '子公司', orgLevel: 1, parentOrgName: '-', status: 'ACTIVE', effectiveDate: '2020-01-01', updateTime: '2026-04-20 10:30:00' },
          { orgId: '2', orgCode: 'ORG002', orgName: '人力资源部', groupOrgId: 'G002', orgType: 'DEPT', orgTypeText: '部门', orgLevel: 2, parentOrgName: '集团总部', status: 'ACTIVE', effectiveDate: '2020-01-01', updateTime: '2026-04-20 10:30:00' },
          { orgId: '3', orgCode: 'ORG003', orgName: '财务部', groupOrgId: 'G003', orgType: 'DEPT', orgTypeText: '部门', orgLevel: 2, parentOrgName: '集团总部', status: 'ACTIVE', effectiveDate: '2020-01-01', updateTime: '2026-04-20 10:30:00' },
          { orgId: '4', orgCode: 'ORG004', orgName: '项目组A', groupOrgId: '', orgType: 'VIRTUAL', orgTypeText: '虚拟组织', orgLevel: 3, parentOrgName: '财务部', status: 'ACTIVE', effectiveDate: '2026-01-01', updateTime: '2026-04-18 15:20:00' },
          { orgId: '5', orgCode: 'ORG005', orgName: '子公司B', groupOrgId: 'G005', orgType: 'COMPANY', orgTypeText: '子公司', orgLevel: 1, parentOrgName: '-', status: 'INACTIVE', effectiveDate: '2021-06-01', updateTime: '2026-04-15 09:00:00' }
        ]
        this.pagination.total = 5
        this.loading = false
      }, 500)
    },
    getOrgTypeTag(type) {
      const typeMap = {
        'DEPT': '',
        'COMPANY': 'success',
        'VIRTUAL': 'warning'
      }
      return typeMap[type] || ''
    },
    handleSearch() {
      this.pagination.currentPage = 1
      this.loadData()
    },
    handleReset() {
      this.searchForm = {
        orgCode: '',
        orgName: '',
        orgType: '',
        status: ''
      }
      this.handleSearch()
    },
    handleRefresh() {
      this.loadData()
    },
    handleSizeChange(val) {
      this.pagination.pageSize = val
      this.loadData()
    },
    handleCurrentChange(val) {
      this.pagination.currentPage = val
      this.loadData()
    },
    handleAdd() {
      this.dialogTitle = '新增组织'
      this.form = {
        orgId: '',
        orgCode: '',
        orgName: '',
        groupOrgId: '',
        parentOrgId: '',
        orgType: '',
        orgLevel: 1,
        effectiveDate: '',
        status: 'ACTIVE'
      }
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogTitle = '编辑组织'
      this.form = { ...row }
      this.dialogVisible = true
    },
    handleView(row) {
      this.viewData = { ...row }
      this.viewDialogVisible = true
    },
    handleDelete(row) {
      this.$confirm('确定要删除该组织吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('删除成功')
        this.loadData()
      }).catch(() => {})
    },
    handleStatusChange(row) {
      this.$message.success(`状态已更新为${row.status === 'ACTIVE' ? '有效' : '无效'}`)
    },
    handleSubmit() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.$message.success(this.dialogTitle + '成功')
          this.dialogVisible = false
          this.loadData()
        }
      })
    },
    handleImport() {
      this.$message.info('导入功能开发中')
    },
    handleExport() {
      this.$message.info('导出功能开发中')
    }
  }
}
</script>

<style scoped>
.organization-container {
  height: 100%;
}

.search-container {
  background-color: var(--color-background);
  border-radius: var(--radius-md);
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-level-1);
}

.table-container {
  background-color: var(--color-background);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  box-shadow: var(--shadow-level-1);
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}

.toolbar-left {
  display: flex;
  gap: var(--spacing-sm);
}

.pagination-container {
  margin-top: var(--spacing-md);
  text-align: right;
}
</style>
