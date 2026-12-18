<template>
  <div class="person-container">
    <!-- 搜索区域 -->
    <div class="search-container">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="工号">
          <el-input v-model="searchForm.empNo" placeholder="请输入工号" clearable></el-input>
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="searchForm.empName" placeholder="请输入姓名" clearable></el-input>
        </el-form-item>
        <el-form-item label="所属组织">
          <el-cascader
            v-model="searchForm.orgId"
            :options="orgTreeData"
            :props="{ label: 'orgName', value: 'orgId' }"
            placeholder="请选择组织"
            clearable
          ></el-cascader>
        </el-form-item>
        <el-form-item label="人员状态">
          <el-select v-model="searchForm.empStatus" placeholder="请选择" clearable>
            <el-option label="在职" value="ACTIVE"></el-option>
            <el-option label="离职" value="TERMINATED"></el-option>
            <el-option label="待入职" value="PENDING"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="入职日期">
          <el-date-picker
            v-model="searchForm.hireDateRange"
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
          <el-button type="primary" @click="handleAdd">
            <i class="el-icon-plus"></i> 新增人员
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
        <el-table-column prop="empNo" label="工号" width="100"></el-table-column>
        <el-table-column prop="empName" label="姓名" width="100"></el-table-column>
        <el-table-column prop="gender" label="性别" width="60" align="center"></el-table-column>
        <el-table-column prop="orgName" label="所属组织" width="150" show-overflow-tooltip></el-table-column>
        <el-table-column prop="positionName" label="岗位" width="100" show-overflow-tooltip></el-table-column>
        <el-table-column prop="mobile" label="手机号" width="130">
          <template slot-scope="scope">
            <span class="sensitive-data">{{ scope.row.mobile }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip></el-table-column>
        <el-table-column prop="empStatus" label="状态" width="80" align="center">
          <template slot-scope="scope">
            <el-tag :type="getStatusType(scope.row.empStatus)" size="small">
              {{ scope.row.empStatusText }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="hireDate" label="入职日期" width="120" class-name="time-text"></el-table-column>
        <el-table-column label="邮箱状态" width="90" align="center">
          <template slot-scope="scope">
            <i :class="scope.row.emailGenerated ? 'el-icon-circle-check' : 'el-icon-circle-close'"
               :style="{ color: scope.row.emailGenerated ? 'var(--color-success)' : 'var(--color-danger)' }"></i>
          </template>
        </el-table-column>
        <el-table-column label="账号状态" width="90" align="center">
          <template slot-scope="scope">
            <i :class="scope.row.accountGenerated ? 'el-icon-circle-check' : 'el-icon-circle-close'"
               :style="{ color: scope.row.accountGenerated ? 'var(--color-success)' : 'var(--color-danger)' }"></i>
          </template>
        </el-table-column>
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
      width="650px"
      :close-on-click-modal="false"
    >
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工号" prop="empNo">
              <el-input v-model="form.empNo" placeholder="请输入工号"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="empName">
              <el-input v-model="form.empName" placeholder="请输入姓名"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-select v-model="form.gender" placeholder="请选择" style="width: 100%;">
                <el-option label="男" value="M"></el-option>
                <el-option label="女" value="F"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="mobile">
              <el-input v-model="form.mobile" placeholder="请输入手机号"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="所属组织" prop="orgId">
          <el-cascader
            v-model="form.orgId"
            :options="orgTreeData"
            :props="{ label: 'orgName', value: 'orgId' }"
            placeholder="请选择组织"
            style="width: 100%;"
          ></el-cascader>
        </el-form-item>
        <el-form-item label="岗位" prop="positionName">
          <el-input v-model="form.positionName" placeholder="请输入岗位"></el-input>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="入职日期" prop="hireDate">
              <el-date-picker
                v-model="form.hireDate"
                type="date"
                placeholder="请选择入职日期"
                style="width: 100%;"
                value-format="yyyy-MM-dd"
              ></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="人员状态" prop="empStatus">
              <el-select v-model="form.empStatus" placeholder="请选择" style="width: 100%;">
                <el-option label="在职" value="ACTIVE"></el-option>
                <el-option label="离职" value="TERMINATED"></el-option>
                <el-option label="待入职" value="PENDING"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="离职日期" prop="terminationDate" v-if="form.empStatus === 'TERMINATED'">
          <el-date-picker
            v-model="form.terminationDate"
            type="date"
            placeholder="请选择离职日期"
            style="width: 100%;"
            value-format="yyyy-MM-dd"
          ></el-date-picker>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </span>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog title="人员详情" :visible.sync="viewDialogVisible" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="工号">{{ viewData.empNo }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ viewData.empName }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ viewData.gender }}</el-descriptions-item>
        <el-descriptions-item label="所属组织">{{ viewData.orgName }}</el-descriptions-item>
        <el-descriptions-item label="岗位">{{ viewData.positionName }}</el-descriptions-item>
        <el-descriptions-item label="手机号">
          <span class="sensitive-data">{{ viewData.mobile }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="邮箱" :span="2">{{ viewData.email }}</el-descriptions-item>
        <el-descriptions-item label="人员状态">
          <el-tag :type="getStatusType(viewData.empStatus)" size="small">{{ viewData.empStatusText }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="邮箱状态">
          <span :style="{ color: viewData.emailGenerated ? 'var(--color-success)' : 'var(--color-danger)' }">
            {{ viewData.emailGenerated ? '已生成' : '未生成' }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="账号状态">
          <span :style="{ color: viewData.accountGenerated ? 'var(--color-success)' : 'var(--color-danger)' }">
            {{ viewData.accountGenerated ? '已生成' : '未生成' }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="入职日期">{{ viewData.hireDate }}</el-descriptions-item>
        <el-descriptions-item label="离职日期">{{ viewData.terminationDate || '-' }}</el-descriptions-item>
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
  name: 'PersonList',
  data() {
    return {
      searchForm: {
        empNo: '',
        empName: '',
        orgId: '',
        empStatus: '',
        hireDateRange: []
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
      dialogTitle: '新增人员',
      form: {
        empId: '',
        empNo: '',
        empName: '',
        gender: '',
        mobile: '',
        orgId: '',
        positionName: '',
        hireDate: '',
        empStatus: 'PENDING',
        terminationDate: ''
      },
      rules: {
        empNo: [{ required: true, message: '请输入工号', trigger: 'blur' }],
        empName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
        orgId: [{ required: true, message: '请选择组织', trigger: 'change' }]
      },
      viewData: {},
      orgTreeData: [
        { orgId: '1', orgName: '集团总部', children: [
          { orgId: '2', orgName: '人力资源部' },
          { orgId: '3', orgName: '财务部' }
        ]}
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
          { empId: '1', empNo: 'E001', empName: '张三', gender: '男', orgId: '2', orgName: '人力资源部', positionName: 'HR经理', mobile: '138****1234', email: 'zhangsan@company.com', empStatus: 'ACTIVE', empStatusText: '在职', hireDate: '2020-01-15', emailGenerated: true, accountGenerated: true, createTime: '2020-01-15 10:00:00', updateTime: '2026-04-20 10:30:00' },
          { empId: '2', empNo: 'E002', empName: '李四', gender: '女', orgId: '2', orgName: '人力资源部', positionName: '招聘专员', mobile: '139****5678', email: 'lisi@company.com', empStatus: 'ACTIVE', empStatusText: '在职', hireDate: '2021-03-20', emailGenerated: true, accountGenerated: true, createTime: '2021-03-20 09:00:00', updateTime: '2026-04-20 10:30:00' },
          { empId: '3', empNo: 'E003', empName: '王五', gender: '男', orgId: '3', orgName: '财务部', positionName: '财务主管', mobile: '137****9012', email: 'wangwu@company.com', empStatus: 'ACTIVE', empStatusText: '在职', hireDate: '2019-06-01', emailGenerated: true, accountGenerated: true, createTime: '2019-06-01 08:00:00', updateTime: '2026-04-20 10:30:00' },
          { empId: '4', empNo: 'E004', empName: '赵六', gender: '女', orgId: '3', orgName: '财务部', positionName: '会计', mobile: '136****3456', email: '', empStatus: 'PENDING', empStatusText: '待入职', hireDate: '2026-05-01', emailGenerated: false, accountGenerated: false, createTime: '2026-04-15 14:00:00', updateTime: '2026-04-20 10:30:00' },
          { empId: '5', empNo: 'E005', empName: '孙七', gender: '男', orgId: '2', orgName: '人力资源部', positionName: '培训专员', mobile: '135****7890', email: 'sunqi@company.com', empStatus: 'TERMINATED', empStatusText: '离职', hireDate: '2020-08-01', terminationDate: '2026-03-31', emailGenerated: true, accountGenerated: true, createTime: '2020-08-01 10:00:00', updateTime: '2026-03-31 18:00:00' }
        ]
        this.pagination.total = 5
        this.loading = false
      }, 500)
    },
    getStatusType(status) {
      const typeMap = {
        'ACTIVE': 'success',
        'PENDING': 'warning',
        'TERMINATED': 'info'
      }
      return typeMap[status] || ''
    },
    handleSearch() {
      this.pagination.currentPage = 1
      this.loadData()
    },
    handleReset() {
      this.searchForm = {
        empNo: '',
        empName: '',
        orgId: '',
        empStatus: '',
        hireDateRange: []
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
      this.dialogTitle = '新增人员'
      this.form = {
        empId: '',
        empNo: '',
        empName: '',
        gender: '',
        mobile: '',
        orgId: '',
        positionName: '',
        hireDate: '',
        empStatus: 'PENDING',
        terminationDate: ''
      }
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogTitle = '编辑人员'
      this.form = { ...row }
      this.dialogVisible = true
    },
    handleView(row) {
      this.viewData = { ...row }
      this.viewDialogVisible = true
    },
    handleDelete(row) {
      this.$confirm('确定要删除该人员吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('删除成功')
        this.loadData()
      }).catch(() => {})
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
.person-container {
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
