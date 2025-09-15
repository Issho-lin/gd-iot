/*
 * @Author: linqibin
 * @Date: 2023-05-25 10:58:42
 * @LastEditors: liuyue
 * @LastEditTime: 2024-06-21 18:24:03
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'engine'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'engine',
  })
}
import type { SceneApi } from '@/api/engine'
import {
  ActionType,
  ConditionType,
  DevActionType,
  DevTriggerType,
  TimeRangeType,
  TriggerType,
} from '@/constans/engine'
/**
 * 触发器校验器
 * @param _rule
 * @param v
 * @returns
 */
export const TriggerValidator = (_rule: any, v: SceneApi.TriggerProps) => {
  if (!v) {
    return Promise.resolve()
  }
  if (v.type === TriggerType.DEVICE_TRIGGER) {
    if (!v.deviceTrigger) {
      return Promise.reject(new Error(t('$请把设备触发信息填写完整$')))
    }
    if (!v.deviceTrigger.productKey) {
      return Promise.reject(new Error(t('$请选择产品$')))
    }
    if (!v.deviceTrigger.type) {
      return Promise.reject(new Error(t('$请选择触发方式$')))
    }
    if (v.deviceTrigger.type === DevTriggerType.PROPERTY_TRIGGER) {
      if (!v.deviceTrigger.propertyTrigger?.identifier) {
        return Promise.reject(new Error(t('$请选择属性名称$')))
      }
      if (!v.deviceTrigger.propertyTrigger.operator) {
        return Promise.reject(new Error(t('$请选择对比策略$')))
      }
      console.log(v.deviceTrigger.propertyTrigger)

      if (!v.deviceTrigger.propertyTrigger.value && v.deviceTrigger.propertyTrigger.value !== 0) {
        return Promise.reject(new Error(t('$请填写/选择属性对比值$')))
      }
    }
    if (v.deviceTrigger.type === DevTriggerType.EVENT_TRIGGER) {
      if (!v.deviceTrigger.eventTrigger?.identifier) {
        return Promise.reject(new Error(t('$请选择事件名称$')))
      }
      if (!v.deviceTrigger.eventTrigger.outputDataIdentifier) {
        return Promise.reject(new Error(t('$请选择事件出参$')))
      }
      if (!v.deviceTrigger.eventTrigger.operator) {
        return Promise.reject(new Error(t('$请选择对比策略$')))
      }
      if (!v.deviceTrigger.eventTrigger.value) {
        return Promise.reject(new Error(t('$请填写/选择事件出参对比值$')))
      }
    }
    if (v.deviceTrigger.type === DevTriggerType.STATUS_TRIGGER) {
      if (!v.deviceTrigger.statusTrigger) {
        return Promise.reject(new Error(t('$请选择触发状态$')))
      }
    }
  }
  if (v.type === TriggerType.TIME_TRIGGER && !v.timeTrigger?.cron) {
    return Promise.reject(new Error(t('$请从cron选择器中生成表达式$')))
  }
  return Promise.resolve()
}

/**
 * 执行条件校验器
 * @param _rule
 * @param v
 * @returns
 */
export const ConditionValiator = (_rule: any, v: SceneApi.ConditionProps) => {
  if (!v) {
    return Promise.resolve()
  }
  if (v.type === ConditionType.DEVICE_PROPERTY) {
    if (!v.devicePropertyCondition) {
      return Promise.reject(new Error(t('$请把设备状态信息填写完整$')))
    }
    if (!v.devicePropertyCondition.productKey) {
      return Promise.reject(new Error(t('$请选择产品$')))
    }
    if (!v.devicePropertyCondition.did) {
      return Promise.reject(new Error(t('$请选择设备$')))
    }
    if (!v.devicePropertyCondition.propertyFilter?.identifier) {
      return Promise.reject(new Error(t('$请选择属性名称$')))
    }
    if (!v.devicePropertyCondition.propertyFilter.operator) {
      return Promise.reject(new Error(t('$请选择对比策略$')))
    }
    if (
      !v.devicePropertyCondition.propertyFilter.value &&
      v.devicePropertyCondition.propertyFilter.value !== 0
    ) {
      return Promise.reject(new Error(t('$请填写/选择属性对比值$')))
    }
  }
  if (v.type === ConditionType.TIME_RANGE) {
    if (!v.timeRange?.type) {
      return Promise.reject(new Error(t('$请选择执行周期$')))
    }
    console.log(v.timeRange?.date)

    if (
      (v.timeRange?.type === TimeRangeType.WEEK && !v.timeRange?.date) ||
      v.timeRange?.date === undefined
    ) {
      return Promise.reject(new Error(t('$请选择具体日期$')))
    }
    if (!v.timeRange.startTime || !v.timeRange.endTime) {
      return Promise.reject(new Error(t('$请选择时间段$')))
    }
  }
  return Promise.resolve()
}
/**
 * 执行动作校验器
 * @param _rule
 * @param v
 * @returns
 */
export const ActionValidator = (_rule: any, v: SceneApi.ActionProps) => {
  if (!v) {
    return Promise.reject(new Error(t('$请设置执行动作$')))
  }
  if (v.type === ActionType.DEVICE_ACTION) {
    if (!v.deviceAction?.productKey) {
      return Promise.reject(new Error(t('$请选择产品$')))
    }
    if (!v.deviceAction.did) {
      return Promise.reject(new Error(t('$请选择设备$')))
    }
    if (v.deviceAction.type === DevActionType.DEVICE_PROPERTY_ACTION) {
      if (!v.deviceAction.propertyAction?.identifier) {
        return Promise.reject(new Error(t('$请选择属性名称$')))
      }
      if (!v.deviceAction.propertyAction.value) {
        return Promise.reject(new Error(t('$请填写/选择属性值$')))
      }
      // if (!v.deviceAction.propertyAction.delayTime) {
      //   return Promise.reject(new Error('请填写延迟时间'))
      // }
    }
    if (v.deviceAction.type === DevActionType.DEVICE_SERVICE_ACTION) {
      if (!v.deviceAction.serviceAction?.identifier) {
        return Promise.reject(new Error(t('$请选择服务名称$')))
      }
      // if (!v.deviceAction.serviceAction.inputParam) {
      //   return Promise.reject(new Error('请填写/选择服务输入参数'))
      // }
    }
  }

  if (v.type === ActionType.MESSAGE_NOTICE) {
    if (!v?.messageNoticeAction?.appKey) {
      return Promise.reject(new Error(t('$请选择第三方应用$')))
    }
    if (!v?.messageNoticeAction?.pubProtocol) {
      return Promise.reject(new Error('选择推送协议类型'))
    }
  }
  return Promise.resolve()
}
