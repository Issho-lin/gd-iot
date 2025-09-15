import { GET, POST } from '@/api/request'
import type {
  TriggerType,
  DevTriggerType,
  DevStatusTrigger,
  ConditionType,
  TimeRangeType,
  ActionType,
  DevActionType,
} from '@/constans/engine'
import type { ActiveStatus } from '@/constans/status'

export type ReqSceneRulePage = Page & {
  searchKey?: string
}
export type ResSceneRule = {
  id: number
  code: string
  ruleName: string
  ruleDesc: string
  ruleStatus: string
  ruleType: string
  tenantId: string
  createTime: string
  createUser: string
  updateTime: string
  updateUser: string
}
/**
 * 查询场景联动规则列表--分页
 * @param params
 * @returns
 */
export const getSceneRulePages = (params: ReqSceneRulePage) => {
  return GET<{
    total: number
    data: ResSceneRule[]
  }>('/engine/rule/page', params)
}

export type TriggerProps = {
  type: `${TriggerType}`
  deviceTrigger?: {
    type?: `${DevTriggerType}`
    deviceNumber?: string
    productKey?: string
    did?: string
    projectCode?: string
    projectName?: string
    propertyTrigger?: {
      identifier?: string
      identifierName?: string
      operator?: string
      value?: string
      valueName?: string
    }
    eventTrigger?: {
      identifier?: string
      identifierName?: string
      outputDataIdentifier?: string
      dataIdentifierName?: string
      operator?: string
      value?: string
      valueName?: string
    }
    statusTrigger?: `${DevStatusTrigger}`
  }
  timeTrigger?: {
    cron: string
  }
}

export type ConditionProps = {
  type: `${ConditionType}`
  devicePropertyCondition?: {
    deviceNumber?: string
    productKey?: string
    did?: string
    projectCode?: string
    projectName?: string
    propertyFilter?: {
      identifier?: string
      identifierName?: string
      operator?: string
      value?: string
      valueName?: string
    }
  }
  timeRange?: {
    startTime: string
    endTime: string
    type: `${TimeRangeType}`
    date: string
  }
}

export type ActionProps = {
  type: `${ActionType}`
  deviceAction?: {
    type?: `${DevActionType}`
    deviceNumber?: string
    productKey?: string
    did?: string
    projectCode?: string
    projectName?: string
    propertyAction?: {
      identifier?: string
      identifierName?: string
      value?: string
      valueName?: string
      delayTime?: number
    }
    serviceAction?: {
      identifier?: string
      identifierName?: string
      inputParam?: string
    }
  }
  messageNoticeAction?: {
    appKey?: string
    pubProtocol?: string
  }
}

export type ReqAddSceneRule = {
  ruleName: string
  ruleDesc?: string
  triggers: TriggerProps[]
  conditions: ConditionProps[]
  actions: ActionProps[]
}
/**
 * 新增场景联动规则
 * @param params
 * @returns
 */
export const addSceneRule = (params: ReqAddSceneRule) => {
  return POST('/engine/rule/save', params)
}

export type ReqEditSceneRule = ReqAddSceneRule & {
  ruleCode: string
}
/**
 * 编辑场景联动规则
 * @param params
 * @returns
 */
export const editSceneRule = (params: ReqEditSceneRule) => {
  return POST('/engine/rule/update', params)
}

export type ResSceneRuleDetail = ReqEditSceneRule & {
  status: `${ActiveStatus}`
}
/**
 * 获取场景规则详情
 * @param params
 * @returns
 */
export const getSceneRuleDetail = (params: { ruleCode: string }) => {
  return GET<ResSceneRuleDetail>('/engine/rule/detail', params)
}

export type ReqInvokeSceneRule = {
  ruleCode: string
  status: `${ActiveStatus}`
}
/**
 * 启用/禁用场景联动规则
 * @param params
 * @returns
 */
export const invokeSceneRule = (params: ReqInvokeSceneRule) => {
  return POST('/engine/rule/active', params)
}

export type ReqDeleteSceneRule = {
  ruleCode: string
}
/**
 * 删除场景联动规则
 * @param params
 * @returns
 */
export const deleteSceneRule = (params: ReqDeleteSceneRule) => {
  return POST('/engine/rule/delete', params)
}
