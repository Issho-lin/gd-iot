/*
 * @Author: linqibin
 * @Date: 2023-05-17 14:48:51
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 10:40:12
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import type { AlarmApi } from '@/api/engine'
import type { AlarmLevel, AlarmTriggerType } from '@/constans/alarm'
import { AlarmStatus, AlarmTriggerTypeMap } from '@/constans/alarm'
import { AlarmLevelColorMap } from '@/constans/alarm'
import { AlarmLevelMap, AlarmStatusMap } from '@/constans/alarm'
import { WeekDayMap } from '@/constans/common'
import type { ConditionSymbol } from '@/constans/engine'
import { ConditionSymbolMap, TimeRangeType } from '@/constans/engine'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { Space, Tag, Tooltip } from 'antd'
import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
import PointStatus from '@/components/status/point'
type i18nKey = i18nKeys<'engine'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'engine',
  })
}
export const _columns = [
  {
    key: 'configName',
    title: t('$告警配置名称$'),
    ellipsis: true,
  },
  {
    key: 'isEdit',
    title: t('$来源$'),
    render: (isEdit: boolean) => {
      return isEdit ? t('$自建$') : t('$智慧空间操作系统$')
    },
  },
  {
    key: 'productName',
    title: t('$产品$'),
  },
  {
    key: 'configDesc',
    title: t('$说明$'),
    ellipsis: true,
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss'),
  },
]
export const recoverRuleOp = [
  {
    label: t('$自定义$'),
    value: 'CUSTOM',
  },
  {
    label: t('$默认$'),
    value: 'DEFAULT',
  },
]
export const recoverStrategyOp = [
  {
    label: t('$实时值$'),
    value: 'REALTIME',
  },
  {
    label: t('$统计次数$'),
    value: 'COUNT_TIMES',
  },
]
export const ruleColumns = [
  {
    key: 'alarmName',
    title: t('$告警规则名称$'),
  },
  {
    key: 'alarmLevel',
    title: t('$告警等级$'),
    render: (value: AlarmLevel) => {
      const label = AlarmLevelMap.get(value)
      return label ? (
        <PointStatus color={AlarmLevelColorMap.get(value)} label={AlarmLevelMap.get(value)} />
      ) : (
        '--'
      )
    },
  },
  {
    key: 'productName',
    title: t('$产品$'),
  },
  {
    key: 'alarmTriggerType',
    title: t('$告警触发$'),
    render: (value: AlarmTriggerType) => {
      return AlarmTriggerTypeMap.get(value)
    },
  },
  {
    key: 'identifierName',
    title: t('$属性$'),
  },
  {
    key: 'operator',
    title: t('$对比策略$'),
    render: (value: ConditionSymbol) => {
      return ConditionSymbolMap.get(value)
    },
  },
  {
    key: 'valueName',
    title: t('$对比值$'),
  },
  {
    key: 'alarmStatus',
    title: t('$启用规则$'),
    render: (v: AlarmStatus, record: AlarmApi.ResAlarmRule) => {
      const label = AlarmStatusMap.get(v)
      const title = record.conditions?.map(({ timeRange }) => {
        const { type, date, startTime, endTime } = timeRange
        if (type === TimeRangeType.WEEK) {
          return `${date
            .split(',')
            .sort((a, b) => +a - +b)
            .map((d) => WeekDayMap.get(+d))
            .join(',')} （${startTime}~${endTime}）`
        }
        if (date === '') {
          return `每天 （${startTime}~${endTime}）`
        }
        if (date.startsWith('XXXX-XX')) {
          return `每月${date
            .replaceAll('XXXX-XX-', '')
            .split(',')
            .map((item) => item + t('$日$'))
            .join('~')} （${startTime}~${endTime}）`
        }
        if (date.startsWith('XXXX')) {
          return `每年${date
            .replaceAll('XXXX-', '')
            .split(',')
            .join('~')} （${startTime}~${endTime}）`
        }
        return `${date.replace(',', '~')} （${startTime}~${endTime}）`
      })
      return label ? (
        <Space>
          {label}
          {v === AlarmStatus.CUSTOMIZE && (
            <Tooltip
              title={
                <>
                  {title?.map((item, idx) => (
                    // eslint-disable-next-line react/no-array-index-key
                    <div key={idx}>{item}</div>
                  ))}
                </>
              }
              overlayStyle={{
                maxWidth: 'unset',
              }}
            >
              <QuestionCircleOutlined
                style={{
                  color: '#FAAD14',
                }}
              />
            </Tooltip>
          )}
        </Space>
      ) : (
        '--'
      )
    },
  },
  {
    key: 'recoverRule',
    title: t('$告警恢复规则$'),
    render: (v: string) => {
      return recoverRuleOp?.filter((item) => item.value === v)?.[0]?.label
    },
  },
  {
    key: 'recoverStrategy',
    title: t('$告警恢复策略$'),
    render: (v: string) => {
      return recoverStrategyOp?.filter((item) => item.value === v)?.[0]?.label
    },
  },
  {
    key: 'recoverValue',
    title: t('$恢复值/统计次数$'),
  },
]
export const recoverValuePlaceholderMap = {
  '>': t('$需小于等于告警阈值$'),
  '>=': t('$需小于告警阈值$'),
  '<': t('$需大于等于告警阈值$'),
  '<=': t('$需大于告警阈值$'),
}
