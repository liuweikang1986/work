<template>
  <div class="settings-container">
    <el-card>
      <el-tabs v-model="activeTab" type="border-card">

        <el-tab-pane label="数据分级" name="dataLevel">
          <el-form :model="dataLevelConfig" label-width="120px" class="config-form">
            <el-divider content-position="left">数据分级说明</el-divider>
            <el-alert
              title="数据分级说明"
              type="info"
              :closable="false"
              style="margin-bottom: 20px"
            >
              <template slot>
                <ul class="level-desc">
                  <li><strong>公开级：</strong>组织基本信息（名称、编码），所有用户可查看</li>
                  <li><strong>内部级：</strong>人员基本信息（工号、姓名、部门），需登录查看</li>
                  <li><strong>敏感级：</strong>个人敏感信息（手机号、邮箱、身份证），需授权查看</li>
                </ul>
              </template>
            </el-alert>

            <el-divider content-position="left">分级配置</el-divider>
            <el-table :data="dataLevelConfig.levels" border style="margin-bottom: 20px">
              <el-table-column prop="level" label="分级" width="120">
                <template slot-scope="scope">
                  <el-tag :type="getLevelType(scope.row.level)">{{ scope.row.levelName }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="说明"></el-table-column>
              <el-table-column prop="fields" label="包含字段">
                <template slot-scope="scope">
                  <el-tag v-for="field in scope.row.fields" :key="field" size="small" style="margin-right: 5px">
                    {{ field }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200">
                <template slot-scope="scope">
                  <el-button type="text" size="small" @click="handleEditLevel(scope.row)">编辑</el-button>
                </template>
              </el-table-column>
            </el-table>

            <el-divider content-position="left">数据脱敏规则</el-divider>
            <el-form-item label="手机号脱敏">
              <el-switch v-model="dataLevelConfig.maskMobile"></el-switch>
              <span class="form-tip">显示格式：138****8888</span>
            </el-form-item>
            <el-form-item label="邮箱脱敏">
              <el-switch v-model="dataLevelConfig.maskEmail"></el-switch>
              <span class="form-tip">显示格式：a***@company.com</span>
            </el-form-item>
            <el-form-item label="身份证脱敏">
              <el-switch v-model="dataLevelConfig.maskIdCard"></el-switch>
              <span class="form-tip">显示格式：110***********1234</span>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="handleSaveDataLevel" :loading="saving">保存配置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 告警配置 -->
        <el-tab-pane label="告警配置" name="alertConfig">
          <el-form :model="alertConfig" label-width="140px" class="config-form">
            <el-divider content-position="left">告警规则</el-divider>
            <el-table :data="alertConfig.rules" border style="margin-bottom: 20px">
              <el-table-column prop="name" label="告警规则" width="180"></el-table-column>
              <el-table-column prop="condition" label="触发条件" width="200"></el-table-column>
              <el-table-column prop="threshold" label="阈值" width="120"></el-table-column>
              <el-table-column prop="enabled" label="状态" width="100">
                <template slot-scope="scope">
                  <el-switch v-model="scope.row.enabled" @change="handleToggleRule(scope.$index)"></el-switch>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200">
                <template slot-scope="scope">
                  <el-button type="text" size="small" @click="handleEditRule(scope.row)">编辑</el-button>
                  <el-button type="text" size="small" @click="handleTestRule(scope.row)">测试</el-button>
                </template>
              </el-table-column>
            </el-table>

            <el-divider content-position="left">通知方式</el-divider>
            <el-form-item label="通知渠道">
              <el-checkbox-group v-model="alertConfig.channels">
                <el-checkbox label="email">邮件通知</el-checkbox>
                <el-checkbox label="sms">短信通知</el-checkbox>
                <el-checkbox label="dingtalk">钉钉通知</el-checkbox>
                <el-checkbox label="wechat">企业微信</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="告警级别">
              <el-radio-group v-model="alertConfig.level">
                <el-radio label="info">信息</el-radio>
                <el-radio label="warning">警告</el-radio>
                <el-radio label="critical">严重</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="通知邮箱">
                  <el-input v-model="alertConfig.email" placeholder="多个邮箱用逗号分隔"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="联系电话">
                  <el-input v-model="alertConfig.phone" placeholder="多个手机号用逗号分隔"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="钉钉机器人">
              <el-input v-model="alertConfig.dingtalkWebhook" placeholder="请输入钉钉机器人Webhook地址"></el-input>
            </el-form-item>

            <el-divider content-position="left">告警时段</el-divider>
            <el-form-item label="静默时段">
              <el-time-range-picker
                v-model="alertConfig.silentPeriod"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                style="width: 100%"
              ></el-time-range-picker>
              <span class="form-tip">静默时段内不发送告警通知</span>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="handleSaveAlertConfig" :loading="saving">保存配置</el-button>
              <el-button @click="handleTestAlert">发送测试通知</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 接口配置 -->
        <el-tab-pane label="接口配置" name="apiConfig">
          <el-form :model="apiConfig" label-width="140px" class="config-form">
            <el-divider content-position="left">对外API配置</el-divider>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="API版本">
                  <el-select v-model="apiConfig.version" style="width: 100%">
                    <el-option label="v1" value="v1"></el-option>
                    <el-option label="v2" value="v2"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="请求超时(毫秒)">
                  <el-input-number v-model="apiConfig.timeout" :min="1000" :max="60000" style="width: 100%"></el-input-number>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="限流策略">
              <el-switch v-model="apiConfig.rateLimit"></el-switch>
              <span class="form-tip">启用后限制接口调用频率</span>
            </el-form-item>
            <el-form-item label="限流阈值" v-if="apiConfig.rateLimit">
              <el-input-number v-model="apiConfig.rateLimitValue" :min="1" :max="10000" style="width: 200px"></el-input-number>
              <span style="margin-left: 10px">次/分钟</span>
            </el-form-item>
            <el-form-item label="响应压缩">
              <el-switch v-model="apiConfig.compress"></el-switch>
            </el-form-item>
            <el-form-item label="CORS跨域">
              <el-switch v-model="apiConfig.cors"></el-switch>
            </el-form-item>

            <el-divider content-position="left">邮箱系统对接</el-divider>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="邮箱系统地址">
                  <el-input v-model="apiConfig.emailSystemUrl" placeholder="请输入邮箱系统接口地址"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="邮箱生成规则">
                  <el-input v-model="apiConfig.emailRule" placeholder="如：{name}@company.com"></el-input>
                </el-form-item>
              </el-col>
            </el-row>

            <el-divider content-position="left">统一认证对接</el-divider>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="认证系统地址">
                  <el-input v-model="apiConfig.authSystemUrl" placeholder="请输入统一认证系统地址"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="账号生成规则">
                  <el-input v-model="apiConfig.accountRule" placeholder="如：DOMAIN\{name}"></el-input>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item>
              <el-button type="primary" @click="handleSaveApiConfig" :loading="saving">保存配置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 系统参数 -->
        <el-tab-pane label="系统参数" name="systemParams">
          <el-form :model="systemParams" label-width="140px" class="config-form">
            <el-divider content-position="left">日志配置</el-divider>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="日志级别">
                  <el-select v-model="systemParams.logLevel" style="width: 100%">
                    <el-option label="DEBUG" value="debug"></el-option>
                    <el-option label="INFO" value="info"></el-option>
                    <el-option label="WARN" value="warn"></el-option>
                    <el-option label="ERROR" value="error"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="日志保留天数">
                  <el-input-number v-model="systemParams.logRetentionDays" :min="7" :max="365" style="width: 100%"></el-input-number>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="操作日志">
              <el-switch v-model="systemParams.auditLog"></el-switch>
              <span class="form-tip">记录所有管理操作，便于审计追溯</span>
            </el-form-item>
            <el-form-item label="接口日志">
              <el-switch v-model="systemParams.apiLog"></el-switch>
            </el-form-item>

            <el-divider content-position="left">备份配置</el-divider>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="自动备份">
                  <el-switch v-model="systemParams.autoBackup"></el-switch>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="备份频率">
                  <el-select v-model="systemParams.backupFrequency" :disabled="!systemParams.autoBackup" style="width: 100%">
                    <el-option label="每日" value="daily"></el-option>
                    <el-option label="每周" value="weekly"></el-option>
                    <el-option label="每月" value="monthly"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="备份保留份数">
              <el-input-number v-model="systemParams.backupRetentionCount" :min="1" :max="30" style="width: 100%"></el-input-number>
            </el-form-item>

            <el-divider content-position="left">性能配置</el-divider>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="连接池大小">
                  <el-input-number v-model="systemParams.poolSize" :min="5" :max="200" style="width: 100%"></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="缓存超时(秒)">
                  <el-input-number v-model="systemParams.cacheTimeout" :min="60" :max="3600" style="width: 100%"></el-input-number>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item>
              <el-button type="primary" @click="handleSaveSystemParams" :loading="saving">保存配置</el-button>
              <el-button @click="handleBackupNow">立即备份</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'Settings',
  data() {
    return {
      activeTab: 'dataLevel',
      saving: false,
      dataLevelConfig: {
        maskMobile: true,
        maskEmail: true,
        maskIdCard: true,
        levels: [
          {
            level: 'public',
            levelName: '公开级',
            description: '所有用户可查看的基础信息',
            fields: ['org_name', 'org_code']
          },
          {
            level: 'internal',
            levelName: '内部级',
            description: '需登录查看的人员基本信息',
            fields: ['emp_no', 'emp_name', 'org_id', 'position']
          },
          {
            level: 'sensitive',
            levelName: '敏感级',
            description: '需授权查看的敏感个人信息',
            fields: ['mobile', 'email', 'id_card']
          }
        ]
      },
      alertConfig: {
        rules: [
          { name: '同步成功率', condition: '同步成功率 <', threshold: '95%', enabled: true },
          { name: '同步延迟', condition: '同步延迟 >', threshold: '5分钟', enabled: true },
          { name: '接口错误率', condition: '错误率 >', threshold: '1%', enabled: true },
          { name: '数据完整率', condition: '完整率 <', threshold: '99%', enabled: false }
        ],
        channels: ['email', 'dingtalk'],
        level: 'warning',
        email: 'admin@company.com',
        phone: '',
        dingtalkWebhook: '',
        silentPeriod: null
      },
      apiConfig: {
        version: 'v1',
        timeout: 5000,
        rateLimit: true,
        rateLimitValue: 1000,
        compress: true,
        cors: false,
        emailSystemUrl: 'https://mail.company.com/api',
        emailRule: '{pinyin}@company.com',
        authSystemUrl: 'https://auth.company.com/api',
        accountRule: 'DOMAIN\\{pinyin}'
      },
      systemParams: {
        logLevel: 'info',
        logRetentionDays: 180,
        auditLog: true,
        apiLog: true,
        autoBackup: true,
        backupFrequency: 'daily',
        backupRetentionCount: 30,
        poolSize: 50,
        cacheTimeout: 300
      }
    }
  },
  methods: {
    getLevelType(level) {
      const types = { public: '', internal: 'warning', sensitive: 'danger' }
      return types[level] || ''
    },
    handleSaveDataLevel() {
      this.saving = true
      setTimeout(() => {
        this.saving = false
        this.$message.success('数据分级配置已保存')
      }, 800)
    },
    handleEditLevel(row) {
      this.$message.info('编辑分级：' + row.levelName)
    },
    handleToggleRule(index) {
      const rule = this.alertConfig.rules[index]
      this.$message.success(`已${rule.enabled ? '启用' : '停用'}：${rule.name}`)
    },
    handleEditRule(row) {
      this.$message.info('编辑规则：' + row.name)
    },
    handleTestRule(row) {
      this.$message.success(`测试通知已发送：${row.name}`)
    },
    handleSaveAlertConfig() {
      this.saving = true
      setTimeout(() => {
        this.saving = false
        this.$message.success('告警配置已保存')
      }, 800)
    },
    handleTestAlert() {
      this.$message.success('测试通知已发送，请注意查收')
    },
    handleSaveApiConfig() {
      this.saving = true
      setTimeout(() => {
        this.saving = false
        this.$message.success('接口配置已保存')
      }, 800)
    },
    handleSaveSystemParams() {
      this.saving = true
      setTimeout(() => {
        this.saving = false
        this.$message.success('系统参数已保存')
      }, 800)
    },
    handleBackupNow() {
      this.$message.success('备份任务已创建，正在执行...')
    }
  }
}
</script>

<style scoped>
.settings-container {
  padding: 0;
}



.config-form {
  max-width: 900px;
}

.form-tip {
  margin-left: 10px;
  color: var(--color-text-placeholder);
  font-size: 12px;
}

.level-desc {
  margin: 0;
  padding-left: 20px;
  line-height: 2;
}

.level-desc li {
  list-style: none;
}

.level-desc strong {
  color: var(--color-primary);
}
</style>
