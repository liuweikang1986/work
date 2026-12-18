<template>
  <div class="data-receive-container">
    <el-tabs v-model="activeTab" type="border-card">
      <!-- 接口配置 -->
      <el-tab-pane label="接口配置" name="interface">
        <el-card class="config-card">
          <div slot="header" class="card-header">
            <span>集团HR系统接口配置</span>
            <el-button type="text" @click="handleTestHrConnection">
              <i class="el-icon-connection"></i> 测试连接
            </el-button>
          </div>
          <el-form :model="hrInterfaceConfig" label-width="130px" class="config-form">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="接口名称">
                  <el-input v-model="hrInterfaceConfig.name" placeholder="如：集团HR主接口"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="接口状态">
                  <el-tag :type="hrInterfaceConfig.status === 'connected' ? 'success' : 'danger'">
                    {{ hrInterfaceConfig.status === 'connected' ? '已连接' : '未连接' }}
                  </el-tag>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="接口地址">
                  <el-input v-model="hrInterfaceConfig.url" placeholder="https://hr-group.company.com/api">
                    <template slot="append">
                      <el-button @click="handleTestUrl">检测</el-button>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-divider></el-divider>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="认证方式">
                  <el-select v-model="hrInterfaceConfig.authType" placeholder="请选择认证方式" style="width: 100%">
                    <el-option label="OAuth2.0" value="oauth2">
                      <span>OAuth2.0</span>
                      <span class="option-desc">推荐，支持刷新令牌</span>
                    </el-option>
                    <el-option label="API Key + Secret" value="apikey">
                      <span>API Key + Secret</span>
                      <span class="option-desc">简单密钥认证</span>
                    </el-option>
                    <el-option label="JWT Token" value="jwt">
                      <span>JWT Token</span>
                      <span class="option-desc">自包含令牌认证</span>
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="连接超时">
                  <el-input-number v-model="hrInterfaceConfig.timeout" :min="1000" :max="60000" :step="1000" style="width: 100%"></el-input-number>
                  <span class="input-suffix">毫秒</span>
                </el-form-item>
              </el-col>
            </el-row>

            <!-- OAuth2.0 配置 -->
            <div v-if="hrInterfaceConfig.authType === 'oauth2'">
              <el-divider content-position="left">OAuth2.0 配置</el-divider>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="授权地址">
                    <el-input v-model="hrInterfaceConfig.oauthConfig.authorizeUrl" placeholder="OAuth授权地址"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="Token地址">
                    <el-input v-model="hrInterfaceConfig.oauthConfig.tokenUrl" placeholder="获取Token地址"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="Client ID">
                    <el-input v-model="hrInterfaceConfig.oauthConfig.clientId" placeholder="客户端ID"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="Client Secret">
                    <el-input v-model="hrInterfaceConfig.oauthConfig.clientSecret" placeholder="客户端密钥" show-password></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="作用域">
                    <el-input v-model="hrInterfaceConfig.oauthConfig.scope" placeholder="如：read:hr write:hr"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="Token有效期">
                    <el-input-number v-model="hrInterfaceConfig.oauthConfig.tokenExpire" :min="60" :max="86400" style="width: 100%"></el-input-number>
                    <span class="input-suffix">秒</span>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <!-- API Key 配置 -->
            <div v-if="hrInterfaceConfig.authType === 'apikey'">
              <el-divider content-position="left">API Key 配置</el-divider>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="API Key">
                    <el-input v-model="hrInterfaceConfig.apiKeyConfig.key" placeholder="API Key"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="API Secret">
                    <el-input v-model="hrInterfaceConfig.apiKeyConfig.secret" placeholder="API Secret" show-password></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="24">
                  <el-form-item label="签名算法">
                    <el-radio-group v-model="hrInterfaceConfig.apiKeyConfig.signAlgorithm">
                      <el-radio label="MD5">MD5</el-radio>
                      <el-radio label="SHA256">SHA256</el-radio>
                      <el-radio label="HMAC-SHA256">HMAC-SHA256</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <el-divider></el-divider>
            <el-form-item label="同步数据">
              <el-checkbox-group v-model="hrInterfaceConfig.syncDataTypes">
                <el-checkbox label="organization">组织数据</el-checkbox>
                <el-checkbox label="employee">人员数据</el-checkbox>
                <el-checkbox label="position">岗位数据</el-checkbox>
                <el-checkbox label="relationship">人员关系</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="备注">
              <el-input type="textarea" v-model="hrInterfaceConfig.remark" :rows="2" placeholder="接口备注信息"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSaveHrConfig" :loading="saving">保存配置</el-button>
              <el-button @click="handleResetHrConfig">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 接口调用日志 -->
        <el-card class="log-card" style="margin-top: 20px">
          <div slot="header" class="card-header">
            <span>接口调用日志</span>
            <div>
              <el-button type="text" size="small" @click="loadHrLogs">
                <i class="el-icon-refresh"></i> 刷新
              </el-button>
            </div>
          </div>
          <el-table :data="hrLogs" border style="width: 100%" v-loading="logLoading">
            <el-table-column prop="callTime" label="调用时间" width="160"></el-table-column>
            <el-table-column prop="interfaceName" label="接口名称" width="150"></el-table-column>
            <el-table-column prop="method" label="方法" width="80">
              <template slot-scope="scope">
                <el-tag size="small" :type="getMethodType(scope.row.method)">{{ scope.row.method }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="dataType" label="数据类型" width="100"></el-table-column>
            <el-table-column prop="recordCount" label="记录数" width="80" align="center"></el-table-column>
            <el-table-column prop="status" label="状态" width="80" align="center">
              <template slot-scope="scope">
                <el-tag size="small" :type="scope.row.status === '成功' ? 'success' : 'danger'">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="duration" label="耗时" width="100">
              <template slot-scope="scope">
                <span :class="getDurationClass(scope.row.duration)">{{ scope.row.duration }}ms</span>
              </template>
            </el-table-column>
            <el-table-column prop="errorMsg" label="错误信息" show-overflow-tooltip></el-table-column>
          </el-table>
          <el-pagination
            @current-change="handleLogPageChange"
            :current-page="logPagination.page"
            :page-size="logPagination.pageSize"
            layout="total, prev, pager, next"
            :total="logPagination.total"
            style="margin-top: 15px; text-align: right"
          ></el-pagination>
        </el-card>
      </el-tab-pane>

      <!-- 定时任务 -->
      <el-tab-pane label="定时任务" name="schedule">
        <div class="toolbar">
          <el-button type="primary" @click="handleAddTask">
            <i class="el-icon-plus"></i> 新建任务
          </el-button>
        </div>

        <el-table :data="taskList" border style="width: 100%; margin-top: 15px" v-loading="taskLoading">
          <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
          <el-table-column prop="taskName" label="任务名称" width="180"></el-table-column>
          <el-table-column prop="taskType" label="任务类型" width="120">
            <template slot-scope="scope">
              <el-tag size="small" :type="getTaskTypeTag(scope.row.taskType)">{{ scope.row.taskTypeText }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="dataType" label="数据类型" width="100">
            <template slot-scope="scope">
              <span>{{ getDataTypeText(scope.row.dataType) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="cronExpression" label="执行周期" width="120">
            <template slot-scope="scope">
              <el-tooltip :content="getCronDesc(scope.row.cronExpression)" placement="top">
                <span class="cron-text">{{ scope.row.cronExpression }}</span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column prop="lastRunTime" label="上次执行" width="160"></el-table-column>
          <el-table-column prop="nextRunTime" label="下次执行" width="160"></el-table-column>
          <el-table-column prop="status" label="状态" width="80" align="center">
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.status"
                active-value="enabled"
                inactive-value="disabled"
                @change="handleToggleTask(scope.row)"
              ></el-switch>
            </template>
          </el-table-column>
          <el-table-column prop="lastResult" label="执行结果" width="100" align="center">
            <template slot-scope="scope">
              <el-tag size="small" :type="scope.row.lastResult === '成功' ? 'success' : 'danger'">
                {{ scope.row.lastResult }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" align="center" fixed="right">
            <template slot-scope="scope">
              <el-button type="text" size="small" @click="handleEditTask(scope.row)">编辑</el-button>
              <el-button type="text" size="small" @click="handleRunTaskNow(scope.row)">立即执行</el-button>
              <el-button type="text" size="small" @click="handleViewTaskLog(scope.row)">执行日志</el-button>
              <el-button type="text" size="small" @click="handleDeleteTask(scope.row)" style="color: #f56c6c">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 执行记录 -->
        <el-card style="margin-top: 20px">
          <div slot="header" class="card-header">
            <span>执行记录</span>
          </div>
          <el-table :data="executionRecords" border>
            <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
            <el-table-column prop="taskName" label="任务名称" width="150"></el-table-column>
            <el-table-column prop="startTime" label="开始时间" width="160"></el-table-column>
            <el-table-column prop="endTime" label="结束时间" width="160"></el-table-column>
            <el-table-column prop="duration" label="执行时长" width="100">
              <template slot-scope="scope">
                {{ scope.row.duration }}秒
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="80" align="center">
              <template slot-scope="scope">
                <el-tag size="small" :type="getExecutionStatusType(scope.row.status)">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="recordCount" label="处理记录" width="100" align="center"></el-table-column>
            <el-table-column prop="successCount" label="成功" width="80" align="center">
              <template slot-scope="scope">
                <span style="color: #67c23a">{{ scope.row.successCount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="failCount" label="失败" width="80" align="center">
              <template slot-scope="scope">
                <span style="color: #f56c6c">{{ scope.row.failCount }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center">
              <template slot-scope="scope">
                <el-button type="text" size="small" @click="handleViewDetail(scope.row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 同步策略 -->
      <el-tab-pane label="同步策略" name="strategy">
        <el-form :model="syncStrategy" label-width="130px" class="config-form">
          <el-divider content-position="left">基本策略</el-divider>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="同步模式">
                <el-radio-group v-model="syncStrategy.syncMode">
                  <el-radio label="push">推送模式</el-radio>
                  <el-radio label="pull">拉取模式</el-radio>
                  <el-radio label="both">混合模式</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="同步类型">
                <el-checkbox-group v-model="syncStrategy.syncTypes">
                  <el-checkbox label="incremental">增量同步</el-checkbox>
                  <el-checkbox label="full">全量同步</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">增量同步配置</el-divider>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="增量同步频率">
                <el-select v-model="syncStrategy.incrementalFrequency" style="width: 100%">
                  <el-option label="实时" value="realtime"></el-option>
                  <el-option label="每5分钟" value="5min"></el-option>
                  <el-option label="每15分钟" value="15min"></el-option>
                  <el-option label="每30分钟" value="30min"></el-option>
                  <el-option label="每小时" value="hourly"></el-option>
                  <el-option label="每天" value="daily"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="变更字段">
                <el-select v-model="syncStrategy.changeFields" multiple placeholder="选择变更检测字段" style="width: 100%">
                  <el-option label="update_time" value="update_time"></el-option>
                  <el-option label="create_time" value="create_time"></el-option>
                  <el-option label="status" value="status"></el-option>
                  <el-option label="org_id" value="org_id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">全量同步配置</el-divider>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="全量同步周期">
                <el-select v-model="syncStrategy.fullSyncFrequency" style="width: 100%">
                  <el-option label="每天" value="daily"></el-option>
                  <el-option label="每周" value="weekly"></el-option>
                  <el-option label="每月" value="monthly"></el-option>
                  <el-option label="每季度" value="quarterly"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="全量同步时间">
                <el-time-picker
                  v-model="syncStrategy.fullSyncTime"
                  format="HH:mm"
                  value-format="HH:mm"
                  placeholder="选择时间"
                  style="width: 100%"
                ></el-time-picker>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="校验模式">
            <el-radio-group v-model="syncStrategy.verifyMode">
              <el-radio label="hash">哈希校验</el-radio>
              <el-radio label="checksum">校验和校验</el-radio>
              <el-radio label="full_compare">全量对比</el-radio>
            </el-radio-group>
            <span class="form-tip">全量同步时用于数据一致性校验</span>
          </el-form-item>

          <el-divider content-position="left">异常处理策略</el-divider>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="失败重试">
                <el-switch v-model="syncStrategy.enableRetry"></el-switch>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="最大重试次数" v-if="syncStrategy.enableRetry">
                <el-input-number v-model="syncStrategy.maxRetryCount" :min="1" :max="10" style="width: 100%"></el-input-number>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20" v-if="syncStrategy.enableRetry">
            <el-col :span="12">
              <el-form-item label="重试间隔">
                <el-input-number v-model="syncStrategy.retryInterval" :min="1" :max="3600" style="width: 100%"></el-input-number>
                <span class="input-suffix">秒</span>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="重试策略">
                <el-select v-model="syncStrategy.retryStrategy" style="width: 100%">
                  <el-option label="立即重试" value="immediate"></el-option>
                  <el-option label="递增间隔" value="incremental"></el-option>
                  <el-option label="指数退避" value="exponential"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="失败告警">
            <el-switch v-model="syncStrategy.failAlert"></el-switch>
            <span class="form-tip">同步失败时发送告警通知</span>
          </el-form-item>
          <el-form-item label="跳过异常记录">
            <el-switch v-model="syncStrategy.skipError"></el-switch>
            <span class="form-tip">继续处理后续记录，避免整批失败</span>
          </el-form-item>

          <el-divider content-position="left">性能配置</el-divider>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="批处理大小">
                <el-input-number v-model="syncStrategy.batchSize" :min="100" :max="5000" :step="100" style="width: 100%"></el-input-number>
                <span class="input-suffix">条/批</span>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="并发数">
                <el-input-number v-model="syncStrategy.concurrency" :min="1" :max="10" style="width: 100%"></el-input-number>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="限速">
                <el-switch v-model="syncStrategy.enableRateLimit"></el-switch>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="syncStrategy.enableRateLimit">
              <el-form-item label="限速阈值">
                <el-input-number v-model="syncStrategy.rateLimitValue" :min="1" :max="10000" style="width: 100%"></el-input-number>
                <span class="input-suffix">条/秒</span>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item>
            <el-button type="primary" @click="handleSaveStrategy" :loading="saving">保存策略</el-button>
            <el-button @click="handleResetStrategy">重置</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <!-- 异常补偿 -->
      <el-tab-pane label="异常补偿" name="compensation">
        <div class="toolbar">
          <el-button type="primary" @click="handleManualSync">
            <i class="el-icon-refresh"></i> 手工同步
          </el-button>
          <el-button type="warning" @click="handleRetryFailed">
            <i class="el-icon-refresh-left"></i> 重试失败记录
          </el-button>
        </div>

        <el-card style="margin-top: 15px">
          <div slot="header" class="card-header">
            <span>失败记录</span>
            <span class="fail-count">共 {{ failedRecords.length }} 条失败记录</span>
          </div>
          <el-table :data="failedRecords" border v-loading="failLoading">
            <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
            <el-table-column prop="dataType" label="数据类型" width="100">
              <template slot-scope="scope">
                <el-tag size="small">{{ getDataTypeText(scope.row.dataType) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="recordId" label="记录ID" width="150"></el-table-column>
            <el-table-column prop="recordName" label="记录名称" min-width="150"></el-table-column>
            <el-table-column prop="errorType" label="错误类型" width="100">
              <template slot-scope="scope">
                <el-tag size="small" :type="getErrorTypeTag(scope.row.errorType)">
                  {{ scope.row.errorTypeText }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="errorMsg" label="错误信息" show-overflow-tooltip></el-table-column>
            <el-table-column prop="failTime" label="失败时间" width="160"></el-table-column>
            <el-table-column prop="retryCount" label="重试次数" width="100" align="center"></el-table-column>
            <el-table-column label="操作" width="150" align="center">
              <template slot-scope="scope">
                <el-button type="text" size="small" @click="handleRetryRecord(scope.row)">重试</el-button>
                <el-button type="text" size="small" @click="handleIgnoreRecord(scope.row)">忽略</el-button>
                <el-button type="text" size="small" @click="handleForceUpdate(scope.row)">强制更新</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>

        <el-card style="margin-top: 20px">
          <div slot="header" class="card-header">
            <span>补偿日志</span>
          </div>
          <el-table :data="compensationLogs" border>
            <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
            <el-table-column prop="compensationType" label="补偿类型" width="120">
              <template slot-scope="scope">
                <el-tag size="small" :type="getCompensationTypeTag(scope.row.compensationType)">
                  {{ scope.row.compensationTypeText }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="recordId" label="记录ID" width="150"></el-table-column>
            <el-table-column prop="operation" label="操作" width="100"></el-table-column>
            <el-table-column prop="operator" label="操作人" width="100"></el-table-column>
            <el-table-column prop="operationTime" label="操作时间" width="160"></el-table-column>
            <el-table-column prop="result" label="结果" width="80" align="center">
              <template slot-scope="scope">
                <el-tag size="small" :type="scope.row.result === '成功' ? 'success' : 'danger'">
                  {{ scope.row.result }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" show-overflow-tooltip></el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 新建/编辑任务弹窗 -->
    <el-dialog :title="taskDialogTitle" :visible.sync="taskDialogVisible" width="600px">
      <el-form :model="taskForm" :rules="taskRules" label-width="120px" ref="taskForm">
        <el-form-item label="任务名称" prop="taskName">
          <el-input v-model="taskForm.taskName" placeholder="请输入任务名称"></el-input>
        </el-form-item>
        <el-form-item label="任务类型" prop="taskType">
          <el-select v-model="taskForm.taskType" placeholder="请选择任务类型" style="width: 100%">
            <el-option label="增量同步" value="incremental"></el-option>
            <el-option label="全量同步" value="full"></el-option>
            <el-option label="校验同步" value="verify"></el-option>
            <el-option label="数据推送" value="push"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="数据类型" prop="dataType">
          <el-select v-model="taskForm.dataType" placeholder="请选择数据类型" style="width: 100%">
            <el-option label="组织数据" value="organization"></el-option>
            <el-option label="人员数据" value="employee"></el-option>
            <el-option label="岗位数据" value="position"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="执行周期" prop="cronExpression">
          <el-input v-model="taskForm.cronExpression" placeholder="如：0 0 * * * ?">
            <template slot="append">
              <el-popover trigger="hover" placement="top">
                <div class="cron-help">
                  <p><strong>格式：</strong>秒 分 时 日 月 周</p>
                  <p><strong>示例：</strong></p>
                  <p>0 0 * * * ? - 每小时</p>
                  <p>0 0 0 * * ? - 每天凌晨</p>
                  <p>0 0/30 * * * ? - 每30分钟</p>
                </div>
                <i class="el-icon-question" slot="reference"></i>
              </el-popover>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="Cron描述">
          <span class="cron-desc">{{ getCronDesc(taskForm.cronExpression) }}</span>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="taskForm.status" active-value="enabled" inactive-value="disabled"></el-switch>
        </el-form-item>
        <el-form-item label="备注">
          <el-input type="textarea" v-model="taskForm.remark" :rows="2" placeholder="任务备注"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="taskDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleTaskSubmit">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'DataReceive',
  data() {
    return {
      activeTab: 'interface',
      saving: false,
      logLoading: false,
      taskLoading: false,
      failLoading: false,
      hrInterfaceConfig: {
        name: '集团HR主接口',
        status: 'connected',
        url: 'https://hr-group.company.com/api/v1',
        authType: 'oauth2',
        timeout: 30000,
        syncDataTypes: ['organization', 'employee'],
        remark: '',
        oauthConfig: {
          authorizeUrl: 'https://auth.company.com/oauth/authorize',
          tokenUrl: 'https://auth.company.com/oauth/token',
          clientId: '',
          clientSecret: '',
          scope: 'read:hr write:hr',
          tokenExpire: 7200
        },
        apiKeyConfig: {
          key: '',
          secret: '',
          signAlgorithm: 'SHA256'
        }
      },
      hrLogs: [],
      logPagination: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      taskList: [],
      taskDialogVisible: false,
      taskDialogTitle: '新建任务',
      taskForm: {
        taskName: '',
        taskType: '',
        dataType: '',
        cronExpression: '0 0 * * * ?',
        status: 'enabled',
        remark: ''
      },
      taskRules: {
        taskName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
        taskType: [{ required: true, message: '请选择任务类型', trigger: 'change' }],
        dataType: [{ required: true, message: '请选择数据类型', trigger: 'change' }],
        cronExpression: [{ required: true, message: '请输入执行周期', trigger: 'blur' }]
      },
      executionRecords: [],
      syncStrategy: {
        syncMode: 'both',
        syncTypes: ['incremental', 'full'],
        incrementalFrequency: 'hourly',
        changeFields: ['update_time'],
        fullSyncFrequency: 'weekly',
        fullSyncTime: '02:00',
        verifyMode: 'checksum',
        enableRetry: true,
        maxRetryCount: 3,
        retryInterval: 60,
        retryStrategy: 'incremental',
        failAlert: true,
        skipError: true,
        batchSize: 1000,
        concurrency: 3,
        enableRateLimit: true,
        rateLimitValue: 100
      },
      failedRecords: [],
      compensationLogs: []
    }
  },
  created() {
    this.loadHrLogs()
    this.loadTaskList()
    this.loadExecutionRecords()
    this.loadFailedRecords()
    this.loadCompensationLogs()
  },
  methods: {
    getMethodType(method) {
      const types = { 'GET': 'primary', 'POST': 'success', 'PUT': 'warning', 'DELETE': 'danger' }
      return types[method] || 'info'
    },
    getDurationClass(duration) {
      if (duration < 500) return 'duration-good'
      if (duration < 2000) return 'duration-normal'
      return 'duration-slow'
    },
    getTaskTypeTag(type) {
      const types = { 'incremental': 'success', 'full': 'primary', 'verify': 'warning', 'push': 'info' }
      return types[type] || ''
    },
    getDataTypeText(type) {
      const texts = { organization: '组织', employee: '人员', position: '岗位', relationship: '关系' }
      return texts[type] || type
    },
    getCronDesc(cron) {
      if (!cron) return ''
      if (cron === '0 0 * * * ?') return '每小时整点执行'
      if (cron === '0 0 0 * * ?') return '每天凌晨执行'
      if (cron === '0 0/30 * * * ?') return '每30分钟执行'
      if (cron === '0 0 2 * * ?') return '每天凌晨2点执行'
      return cron
    },
    getExecutionStatusType(status) {
      const types = { '成功': 'success', '失败': 'danger', '运行中': 'warning' }
      return types[status] || 'info'
    },
    getErrorTypeTag(type) {
      const types = { 'network': 'warning', 'data': 'danger', 'auth': 'info', 'timeout': '' }
      return types[type] || ''
    },
    getCompensationTypeTag(type) {
      const types = { 'retry': 'warning', 'ignore': 'info', 'force': 'success', 'manual': '' }
      return types[type] || ''
    },
    loadHrLogs() {
      this.logLoading = true
      setTimeout(() => {
        this.hrLogs = [
          { callTime: '2026-04-21 11:15:00', interfaceName: '集团HR主接口', method: 'POST', dataType: 'employee', recordCount: 150, status: '成功', duration: 1250, errorMsg: '' },
          { callTime: '2026-04-21 11:00:00', interfaceName: '集团HR主接口', method: 'POST', dataType: 'organization', recordCount: 25, status: '成功', duration: 580, errorMsg: '' },
          { callTime: '2026-04-21 10:45:00', interfaceName: '集团HR主接口', method: 'GET', dataType: 'employee', recordCount: 0, status: '成功', duration: 320, errorMsg: '' },
          { callTime: '2026-04-21 10:30:00', interfaceName: '集团HR主接口', method: 'POST', dataType: 'employee', recordCount: 89, status: '失败', duration: 5000, errorMsg: '连接超时' },
          { callTime: '2026-04-21 10:15:00', interfaceName: '集团HR主接口', method: 'POST', dataType: 'organization', recordCount: 12, status: '成功', duration: 680, errorMsg: '' }
        ]
        this.logPagination.total = 5
        this.logLoading = false
      }, 500)
    },
    loadTaskList() {
      this.taskLoading = true
      setTimeout(() => {
        this.taskList = [
          { taskId: 'T001', taskName: '人员增量同步', taskType: 'incremental', taskTypeText: '增量同步', dataType: 'employee', cronExpression: '0 0 * * * ?', lastRunTime: '2026-04-21 11:00:00', nextRunTime: '2026-04-21 12:00:00', status: 'enabled', lastResult: '成功' },
          { taskId: 'T002', taskName: '组织增量同步', taskType: 'incremental', taskTypeText: '增量同步', dataType: 'organization', cronExpression: '0 0 * * * ?', lastRunTime: '2026-04-21 11:00:00', nextRunTime: '2026-04-21 12:00:00', status: 'enabled', lastResult: '成功' },
          { taskId: 'T003', taskName: '全量数据同步', taskType: 'full', taskTypeText: '全量同步', dataType: 'employee', cronExpression: '0 0 2 * * ?', lastRunTime: '2026-04-21 02:00:00', nextRunTime: '2026-04-22 02:00:00', status: 'enabled', lastResult: '成功' },
          { taskId: 'T004', taskName: '数据校验', taskType: 'verify', taskTypeText: '校验同步', dataType: 'employee', cronExpression: '0 0 3 * * ?', lastRunTime: '2026-04-21 03:00:00', nextRunTime: '2026-04-22 03:00:00', status: 'enabled', lastResult: '成功' },
          { taskId: 'T005', taskName: '岗位数据同步', taskType: 'push', taskTypeText: '数据推送', dataType: 'position', cronExpression: '0 0/30 * * * ?', lastRunTime: '2026-04-21 11:00:00', nextRunTime: '2026-04-21 11:30:00', status: 'disabled', lastResult: '失败' }
        ]
        this.taskLoading = false
      }, 500)
    },
    loadExecutionRecords() {
      this.executionRecords = [
        { recordId: 'E001', taskName: '人员增量同步', startTime: '2026-04-21 11:00:00', endTime: '2026-04-21 11:01:15', duration: 75, status: '成功', recordCount: 150, successCount: 150, failCount: 0 },
        { recordId: 'E002', taskName: '组织增量同步', startTime: '2026-04-21 11:00:00', endTime: '2026-04-21 11:00:35', duration: 35, status: '成功', recordCount: 25, successCount: 25, failCount: 0 },
        { recordId: 'E003', taskName: '全量数据同步', startTime: '2026-04-21 02:00:00', endTime: '2026-04-21 02:15:30', duration: 930, status: '成功', recordCount: 5680, successCount: 5675, failCount: 5 },
        { recordId: 'E004', taskName: '数据校验', startTime: '2026-04-21 03:00:00', endTime: '2026-04-21 03:08:45', duration: 525, status: '成功', recordCount: 5680, successCount: 5680, failCount: 0 },
        { recordId: 'E005', taskName: '岗位数据同步', startTime: '2026-04-21 11:00:00', endTime: '2026-04-21 11:02:30', duration: 150, status: '失败', recordCount: 45, successCount: 42, failCount: 3 }
      ]
    },
    loadFailedRecords() {
      this.failLoading = true
      setTimeout(() => {
        this.failedRecords = [
          { recordId: 'E1001', dataType: 'employee', recordName: '李明', errorType: 'network', errorTypeText: '网络错误', errorMsg: '连接集团HR系统超时', failTime: '2026-04-21 10:30:00', retryCount: 3 },
          { recordId: 'E1002', dataType: 'employee', recordName: '王芳', errorType: 'data', errorTypeText: '数据异常', errorMsg: '手机号格式不正确', failTime: '2026-04-21 10:30:00', retryCount: 2 },
          { recordId: 'E1003', dataType: 'employee', recordName: '张伟', errorType: 'auth', errorTypeText: '认证失败', errorMsg: 'OAuth Token已过期', failTime: '2026-04-21 10:15:00', retryCount: 3 }
        ]
        this.failLoading = false
      }, 300)
    },
    loadCompensationLogs() {
      this.compensationLogs = [
        { compensationId: 'C001', compensationType: 'retry', compensationTypeText: '自动重试', recordId: 'E1001', operation: '重试', operator: '系统', operationTime: '2026-04-21 10:35:00', result: '成功', remark: '' },
        { compensationId: 'C002', compensationType: 'manual', compensationTypeText: '手工同步', recordId: 'E1002', operation: '修正数据', operator: '管理员', operationTime: '2026-04-21 10:40:00', result: '成功', remark: '修正手机号格式' },
        { compensationId: 'C003', compensationType: 'force', compensationTypeText: '强制更新', recordId: 'E1003', operation: '刷新Token', operator: '管理员', operationTime: '2026-04-21 10:50:00', result: '成功', remark: '重新授权' }
      ]
    },
    handleTestHrConnection() {
      this.$message.info('正在测试连接...')
      setTimeout(() => {
        this.$message.success('连接测试成功！接口响应正常')
        this.hrInterfaceConfig.status = 'connected'
      }, 1500)
    },
    handleTestUrl() {
      if (!this.hrInterfaceConfig.url) {
        this.$message.warning('请输入接口地址')
        return
      }
      this.$message.info('正在检测接口地址...')
      setTimeout(() => {
        this.$message.success('接口地址检测正常')
      }, 1000)
    },
    handleSaveHrConfig() {
      this.saving = true
      setTimeout(() => {
        this.saving = false
        this.$message.success('接口配置已保存')
      }, 800)
    },
    handleResetHrConfig() {
      this.$confirm('确定要重置配置吗？', '提示', { type: 'warning' })
        .then(() => {
          this.$message.info('配置已重置')
        })
        .catch(() => {})
    },
    handleLogPageChange(page) {
      this.logPagination.page = page
      this.loadHrLogs()
    },
    handleAddTask() {
      this.taskDialogTitle = '新建任务'
      this.taskForm = {
        taskName: '',
        taskType: '',
        dataType: '',
        cronExpression: '0 0 * * * ?',
        status: 'enabled',
        remark: ''
      }
      this.taskDialogVisible = true
    },
    handleEditTask(row) {
      this.taskDialogTitle = '编辑任务'
      this.taskForm = { ...row }
      this.taskDialogVisible = true
    },
    handleTaskSubmit() {
      this.$refs.taskForm.validate(valid => {
        if (valid) {
          this.$message.success('任务保存成功')
          this.taskDialogVisible = false
          this.loadTaskList()
        }
      })
    },
    handleToggleTask(row) {
      const action = row.status === 'enabled' ? '启用' : '停用'
      this.$message.success(`任务「${row.taskName}」已${action}`)
    },
    handleRunTaskNow(row) {
      this.$confirm(`确定要立即执行任务「${row.taskName}」吗？`, '提示', { type: 'warning' })
        .then(() => {
          this.$message.success('任务已开始执行，请查看执行记录')
        })
        .catch(() => {})
    },
    handleViewTaskLog(row) {
      this.$message.info(`查看「${row.taskName}」的执行日志`)
    },
    handleDeleteTask(row) {
      this.$confirm(`确定要删除任务「${row.taskName}」吗？`, '提示', { type: 'warning' })
        .then(() => {
          this.$message.success('删除成功')
          this.loadTaskList()
        })
        .catch(() => {})
    },
    handleViewDetail(row) {
      this.$message.info(`查看执行详情：${row.recordId}`)
    },
    handleManualSync() {
      this.$prompt('请输入记录ID或JSON数据', '手工同步', {
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }).then(({ value }) => {
        this.$message.success('手工同步任务已创建')
      }).catch(() => {})
    },
    handleRetryFailed() {
      this.$confirm(`确定要重试所有失败记录吗？共 ${this.failedRecords.length} 条`, '提示', { type: 'warning' })
        .then(() => {
          this.$message.success('重试任务已创建，正在执行...')
        })
        .catch(() => {})
    },
    handleRetryRecord(row) {
      this.$message.success(`正在重试记录：${row.recordId}`)
    },
    handleIgnoreRecord(row) {
      this.$confirm(`确定要忽略记录「${row.recordId}」吗？`, '提示', { type: 'warning' })
        .then(() => {
          this.$message.success('记录已忽略')
        })
        .catch(() => {})
    },
    handleForceUpdate(row) {
      this.$confirm(`确定要强制更新记录「${row.recordId}」吗？`, '警告', { type: 'warning' })
        .then(() => {
          this.$message.success('强制更新成功')
        })
        .catch(() => {})
    },
    handleSaveStrategy() {
      this.saving = true
      setTimeout(() => {
        this.saving = false
        this.$message.success('同步策略已保存')
      }, 800)
    },
    handleResetStrategy() {
      this.$confirm('确定要重置同步策略吗？', '提示', { type: 'warning' })
        .then(() => {
          this.$message.info('同步策略已重置')
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.data-receive-container {
  padding: 0;
}

.config-card, .log-card {
  margin-bottom: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-size: 16px;
  font-weight: bold;
}

.config-form {
  max-width: 900px;
}

.input-suffix {
  margin-left: 8px;
  color: var(--color-text-placeholder);
}

.option-desc {
  display: block;
  font-size: 12px;
  color: #999;
}

.form-tip {
  margin-left: 10px;
  color: var(--color-text-placeholder);
  font-size: 12px;
}

.toolbar {
  display: flex;
  gap: 10px;
}

.cron-text {
  cursor: pointer;
  color: var(--color-primary);
}

.cron-desc {
  color: var(--color-text-secondary);
  font-size: 13px;
}

.cron-help {
  font-size: 12px;
  line-height: 1.8;
}

.cron-help p {
  margin: 5px 0;
}

.duration-good {
  color: #67c23a;
}

.duration-normal {
  color: #e6a23c;
}

.duration-slow {
  color: #f56c6c;
}

.fail-count {
  color: #f56c6c;
  font-size: 14px;
}
</style>
