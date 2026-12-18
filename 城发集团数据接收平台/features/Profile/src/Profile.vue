<template>
  <div class="profile-container">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card class="profile-card">
          <div class="avatar-section">
            <div class="avatar">
              <i class="el-icon-user-solid"></i>
            </div>
            <h3 class="username">{{ userInfo.username }}</h3>
            <p class="role">{{ userInfo.roleName }}</p>
          </div>
          <el-divider></el-divider>
          <div class="user-stats">
            <div class="stat-item">
              <span class="stat-label">最后登录</span>
              <span class="stat-value">{{ userInfo.lastLogin }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">登录次数</span>
              <span class="stat-value">{{ userInfo.loginCount }} 次</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="16">
        <el-card>
          <el-tabs v-model="activeTab">
            <el-tab-pane label="基本信息" name="info">
              <el-form
                ref="infoForm"
                :model="infoForm"
                :rules="infoRules"
                label-width="100px"
                class="info-form"
              >
                <el-form-item label="用户名">
                  <el-input v-model="infoForm.username" disabled></el-input>
                </el-form-item>
                <el-form-item label="姓名" prop="realName">
                  <el-input v-model="infoForm.realName" placeholder="请输入姓名"></el-input>
                </el-form-item>
                <el-form-item label="手机号" prop="mobile">
                  <el-input v-model="infoForm.mobile" placeholder="请输入手机号">
                    <template slot="append">
                      <el-button @click="handleBindMobile" v-if="!infoForm.mobile">绑定</el-button>
                      <span v-else class="binded-tag">已绑定</span>
                    </template>
                  </el-input>
                </el-form-item>
                <el-form-item label="邮箱" prop="email">
                  <el-input v-model="infoForm.email" placeholder="请输入邮箱">
                    <template slot="append">
                      <el-button @click="handleBindEmail" v-if="!infoForm.email">绑定</el-button>
                      <span v-else class="binded-tag">已绑定</span>
                    </template>
                  </el-input>
                </el-form-item>
                <el-form-item label="部门">
                  <el-input v-model="infoForm.department" disabled></el-input>
                </el-form-item>
                <el-form-item label="岗位">
                  <el-input v-model="infoForm.position" disabled></el-input>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleSaveInfo" :loading="saving">保存修改</el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>

            <el-tab-pane label="修改密码" name="password">
              <el-form
                ref="pwdForm"
                :model="pwdForm"
                :rules="pwdRules"
                label-width="120px"
                class="pwd-form"
              >
                <el-form-item label="当前密码" prop="oldPassword">
                  <el-input
                    v-model="pwdForm.oldPassword"
                    type="password"
                    placeholder="请输入当前密码"
                    show-password
                  ></el-input>
                </el-form-item>
                <el-form-item label="新密码" prop="newPassword">
                  <el-input
                    v-model="pwdForm.newPassword"
                    type="password"
                    placeholder="请输入新密码（8-20位）"
                    show-password
                  ></el-input>
                  <div class="password-strength">
                    <span>密码强度：</span>
                    <el-progress
                      :percentage="passwordStrength"
                      :status="passwordStrengthStatus"
                      :show-text="false"
                    ></el-progress>
                    <span :class="['strength-text', passwordLevel]">{{ passwordLevelText }}</span>
                  </div>
                </el-form-item>
                <el-form-item label="确认密码" prop="confirmPassword">
                  <el-input
                    v-model="pwdForm.confirmPassword"
                    type="password"
                    placeholder="请再次输入新密码"
                    show-password
                  ></el-input>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleChangePassword" :loading="changingPwd">修改密码</el-button>
                  <el-button @click="resetPwdForm">重置</el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>

            <el-tab-pane label="登录日志" name="loginLog">
              <el-table :data="loginLogs" v-loading="logLoading">
                <el-table-column prop="loginTime" label="登录时间" width="180"></el-table-column>
                <el-table-column prop="ipAddress" label="IP地址" width="150"></el-table-column>
                <el-table-column prop="device" label="登录设备"></el-table-column>
                <el-table-column prop="browser" label="浏览器" width="120"></el-table-column>
                <el-table-column prop="location" label="登录地点" width="150"></el-table-column>
                <el-table-column prop="status" label="状态" width="80">
                  <template slot-scope="scope">
                    <el-tag :type="scope.row.status === '成功' ? 'success' : 'danger'" size="small">
                      {{ scope.row.status }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>
              <el-pagination
                @current-change="handleLogPageChange"
                :current-page="logPagination.page"
                :page-size="logPagination.pageSize"
                layout="total, prev, pager, next"
                :total="logPagination.total"
                class="log-pagination"
              ></el-pagination>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  name: 'Profile',
  data() {
    const validateConfirmPwd = (rule, value, callback) => {
      if (value !== this.pwdForm.newPassword) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }
    const validateNewPwd = (rule, value, callback) => {
      if (this.pwdForm.oldPassword && value === this.pwdForm.oldPassword) {
        callback(new Error('新密码不能与当前密码相同'))
      } else {
        callback()
      }
    }
    return {
      activeTab: 'info',
      saving: false,
      changingPwd: false,
      logLoading: false,
      userInfo: {
        username: 'admin',
        roleName: '系统管理员',
        lastLogin: '2026-04-21 09:30:00',
        loginCount: 156
      },
      infoForm: {
        username: 'admin',
        realName: '管理员',
        mobile: '138****8888',
        email: 'admin@company.com',
        department: '企业信息部',
        position: '系统管理员'
      },
      infoRules: {
        realName: [
          { required: true, message: '请输入姓名', trigger: 'blur' }
        ],
        mobile: [
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
        ],
        email: [
          { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
        ]
      },
      pwdForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      pwdRules: {
        oldPassword: [
          { required: true, message: '请输入当前密码', trigger: 'blur' }
        ],
        newPassword: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 8, max: 20, message: '密码长度为8-20位', trigger: 'blur' },
          { validator: validateNewPwd, trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请再次输入新密码', trigger: 'blur' },
          { validator: validateConfirmPwd, trigger: 'blur' }
        ]
      },
      loginLogs: [
        { loginTime: '2026-04-21 09:30:00', ipAddress: '192.168.1.100', device: 'Windows 10', browser: 'Chrome 120', location: '北京市海淀区', status: '成功' },
        { loginTime: '2026-04-20 18:45:00', ipAddress: '192.168.1.100', device: 'Windows 10', browser: 'Chrome 120', location: '北京市海淀区', status: '成功' },
        { loginTime: '2026-04-20 09:15:00', ipAddress: '192.168.1.100', device: 'Windows 10', browser: 'Chrome 119', location: '北京市海淀区', status: '成功' },
        { loginTime: '2026-04-19 17:30:00', ipAddress: '10.0.0.5', device: 'MacOS', browser: 'Safari 17', location: '北京市朝阳区', status: '成功' },
        { loginTime: '2026-04-19 10:00:00', ipAddress: '192.168.1.100', device: 'Windows 10', browser: 'Chrome 119', location: '北京市海淀区', status: '失败' }
      ],
      logPagination: {
        page: 1,
        pageSize: 10,
        total: 5
      }
    }
  },
  computed: {
    passwordStrength() {
      const pwd = this.pwdForm.newPassword
      if (!pwd) return 0
      let strength = 0
      if (pwd.length >= 8) strength += 25
      if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength += 25
      if (/\d/.test(pwd)) strength += 25
      if (/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) strength += 25
      return strength
    },
    passwordLevel() {
      if (this.passwordStrength <= 25) return 'weak'
      if (this.passwordStrength <= 50) return 'medium'
      if (this.passwordStrength <= 75) return 'strong'
      return 'very-strong'
    },
    passwordLevelText() {
      const levels = { weak: '弱', medium: '中等', strong: '强', 'very-strong': '非常强' }
      return levels[this.passwordLevel]
    },
    passwordStrengthStatus() {
      const status = { weak: 'exception', medium: 'warning', strong: 'normal', 'very-strong': 'success' }
      return status[this.passwordLevel]
    }
  },
  methods: {
    handleSaveInfo() {
      this.$refs.infoForm.validate(valid => {
        if (valid) {
          this.saving = true
          setTimeout(() => {
            this.saving = false
            this.$message.success('保存成功')
          }, 800)
        }
      })
    },
    handleBindMobile() {
      this.$prompt('请输入手机号', '绑定手机号', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /^1[3-9]\d{9}$/,
        inputErrorMessage: '手机号格式不正确'
      }).then(({ value }) => {
        this.infoForm.mobile = value.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
        this.$message.success('手机号绑定成功')
      }).catch(() => {})
    },
    handleBindEmail() {
      this.$prompt('请输入邮箱地址', '绑定邮箱', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /^[\w.-]+@[\w.-]+\.\w+$/,
        inputErrorMessage: '邮箱格式不正确'
      }).then(({ value }) => {
        this.infoForm.email = value
        this.$message.success('邮箱绑定成功')
      }).catch(() => {})
    },
    handleChangePassword() {
      this.$refs.pwdForm.validate(valid => {
        if (valid) {
          this.$confirm('确认修改密码？修改后需重新登录', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.changingPwd = true
            setTimeout(() => {
              this.changingPwd = false
              this.$message.success('密码修改成功，请重新登录')
              this.$router.push('/login')
            }, 1000)
          }).catch(() => {})
        }
      })
    },
    resetPwdForm() {
      this.$refs.pwdForm.resetFields()
    },
    handleLogPageChange(page) {
      this.logPagination.page = page
    }
  }
}
</script>

<style scoped>
.profile-container {
  padding: 0;
}

.profile-card {
  text-align: center;
}

.avatar-section {
  padding: 20px 0;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.avatar i {
  font-size: 50px;
  color: #fff;
}

.username {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 8px;
  color: var(--color-text-primary);
}

.role {
  color: var(--color-primary);
  font-size: 14px;
}

.user-stats {
  padding: 0 10px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--color-border);
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-label {
  color: var(--color-text-secondary);
}

.stat-value {
  font-weight: 500;
}

.info-form,
.pwd-form {
  max-width: 500px;
  padding-top: 20px;
}

.password-strength {
  display: flex;
  align-items: center;
  margin-top: 8px;
  font-size: 12px;
}

.password-strength .el-progress {
  flex: 1;
  margin: 0 10px;
}

.strength-text {
  font-weight: 500;
}

.strength-text.weak {
  color: #f56c6c;
}

.strength-text.medium {
  color: #e6a23c;
}

.strength-text.strong {
  color: #67c23a;
}

.strength-text.very-strong {
  color: #409eff;
}

.binded-tag {
  color: #67c23a;
  font-size: 12px;
}

.log-pagination {
  margin-top: 20px;
  text-align: right;
}
</style>
