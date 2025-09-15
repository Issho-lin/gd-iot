/*
 * @Author:  liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 10:29:44
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import type { AlarmLevel, AlarmPushStatus } from '@/constans/alarm'
import {
  AlarmDeviceStatusMap,
  AlarmLevelMap,
  AlarmLevelOpt,
  AlarmPushStatusMap,
} from '@/constans/alarm'
import dayjs from 'dayjs'
import { eventTypeOp, valueTypeOp } from '../../model/const'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'device'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'device',
  })
}

export const basicInfo = [
  {
    label: t('$设备名称$'),
    value: 'deviceName',
  },
  {
    label: t('$设备ID$'),
    value: 'deviceNumber',
  },
  {
    label: t('$产品名称$'),
    value: 'productName',
  },
  {
    label: t('$产品编码$'),
    value: 'productKey',
  },
  {
    label: t('$所属项目$'),
    value: 'projectName',
  },
  {
    label: t('$系统ID$'),
    value: 'did',
  },
  {
    label: t('$设备类型$'),
    value: 'nodeType',
  },
  {
    label: t('$绑定网关$'),
    value: 'parentName',
  },
  {
    label: t('$在线状态$'),
    value: 'onlineStatus',
  },
  {
    label: t('$设备标签$'),
    value: 'tags',
  },
  {
    label: t('$创建时间$'),
    value: 'createTime',
  },
  {
    label: t('$最后通信时间$'),
    value: 'latestMsgTime',
  },
  {
    label: t('$修改时间$'),
    value: 'updateTime',
  },
  {
    label: t('$说明$'),
    value: 'deviceDesc',
  },
  {
    label: t('$日志开关$'),
    value: 'enableServerLog',
  },
]
export const deviceConnectInfo = [
  // {
  //   label: '时间戳',
  //   value: 'timestamp',
  // },
  {
    label: 'ClientId',
    value: 'clientId',
  },
  {
    label: t('$账号$'),
    value: 'account',
  },
  {
    label: t('$密码$'),
    value: 'password',
  },
]
export function detailMap(modelList?: any, logTypeOp?: any, openDetaill?: any) {
  const map: Record<string, any> = {
    original: {
      input: {
        show: false,
      },
      select: {
        show: false,
      },
      data: {
        show: true,
      },
      tableColumns: [
        {
          key: 'time',
          title: t('$上报时间$'),
          width: 400,
          ellipsis: true,
          render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
        },
        {
          key: 'content',
          title: t('$原始数据报文$'),
          ellipsis: true,
        },
      ],
      actions: ['view'],
      tableKey: 'id',
      actionsWidth: 80,
      searchShow: true,
    },
    attribute: {
      input: {
        show: false,
      },
      select: {
        show: false,
        name: 'identifier',
        placeholder: t('$请选择属性$'),
        options: modelList?.properties || [],
      },
      data: {
        show: false,
      },
      tableColumns: [
        {
          key: 'name',
          title: t('$属性名称$'),
          ellipsis: true,
        },
        {
          key: 'identifier',
          title: t('$属性标识符$'),
          ellipsis: true,
        },
        {
          key: 'type',
          title: t('$数据类型$'),
          ellipsis: true,
          render: (record: string) => {
            return valueTypeOp.find((item) => item.value === record?.toUpperCase())?.label
          },
        },
        {
          key: 'value',
          title: t('$设备数据$'),
          ellipsis: true,
        },
        {
          key: 'unit',
          title: t('$单位$'),
          ellipsis: true,
        },
        {
          key: 'time',
          title: t('$最后更新时间$'),
          ellipsis: true,
          render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
        },
      ],
      actions: ['detail'],
      tableKey: 'identifier',
      actionsWidth: 80,
      searchShow: false,
    },
    serve: {
      input: {
        show: false,
      },
      select: {
        show: true,
        name: 'identifier',
        placeholder: t('$请选择服务$'),
        options: modelList?.services || [],
      },
      data: {
        show: true,
      },
      tableColumns: [
        {
          key: 'name',
          title: t('$服务名称$'),
          ellipsis: true,
        },
        {
          key: 'identifier',
          title: t('$服务标识符$'),
          ellipsis: true,
        },
        {
          key: 'messageId',
          title: 'messageId',
          ellipsis: true,
        },
        {
          key: 'inputData',
          title: t('$输入参数$'),
          ellipsis: true,
        },
        {
          key: 'outputData',
          title: t('$输出参数$'),
          ellipsis: true,
        },
        {
          key: 'updateTime',
          title: t('$操作时间$'),
          ellipsis: true,
          render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
        },
      ],
      tableKey: 'createTime',
      actionsWidth: 80,
      searchShow: true,
    },
    event: {
      input: {
        show: false,
      },
      select: {
        show: true,
        name: 'identifier',
        placeholder: t('$请选择事件$'),
        options: modelList?.events || [],
      },
      data: {
        show: true,
      },
      tableColumns: [
        {
          key: 'name',
          title: t('$事件名称$'),
          ellipsis: true,
        },
        {
          key: 'identifier',
          title: t('$事件标识符$'),
          ellipsis: true,
        },
        {
          key: 'eventType',
          title: t('$事件类型$'),
          ellipsis: true,
          render: (record: string) => eventTypeOp.find((item) => item.value === record)?.label,
        },
        {
          key: 'outputData',
          title: t('$输出参数$'),
          ellipsis: true,
        },
        {
          key: 'time',
          title: t('$上报时间$'),
          ellipsis: true,
          render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
        },
      ],
      tableKey: 'time',
      actionsWidth: 80,
      searchShow: true,
    },
    alarm: {
      input: {
        show: true,
        name: 'alarmContent',
        placeholder: t('$请输入告警详情$'),
      },
      select: {
        show: true,
        name: 'alarmLevel',
        placeholder: t('$请选择告警等级$'),
        options: AlarmLevelOpt,
      },
      data: {
        show: false,
      },
      tableColumns: [
        {
          key: 'alarmStatus',
          title: t('$告警状态$'),
          ellipsis: true,
          render: (text: string) => {
            return AlarmDeviceStatusMap.get(text) ?? '--'
          },
        },
        {
          key: 'alarmLevel',
          title: t('$告警等级$'),
          ellipsis: true,
          render: (text: AlarmLevel) => {
            return AlarmLevelMap.get(text) ?? '--'
          },
        },
        {
          key: 'alarmContent',
          title: t('$告警详情$'),
          ellipsis: true,
        },
        {
          key: 'alarmTime',
          title: t('$告警时间$'),
          ellipsis: true,
          render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
        },
        {
          key: 'alarmPushStatus',
          title: t('$告警推送状态$'),
          ellipsis: true,
          render: (text: AlarmPushStatus) => {
            return AlarmPushStatusMap.get(text) ?? '--'
          },
        },
      ],
      tableKey: 'id',
      actions: ['alarm', 'removeAlarm'],
      actionsWidth: 220,
      searchShow: true,
    },
    dynamicParameter: {
      input: {
        show: false,
      },
      select: {
        show: false,
      },
      data: {
        show: false,
      },
      tableColumns: [
        {
          key: 'parameterName',
          title: t('$动参名称$'),
          ellipsis: true,
        },
        {
          key: 'parameterIdentify',
          title: t('$动参标识符$'),
          ellipsis: true,
        },
        {
          key: 'parameterValue',
          title: t('$动参值$'),
          ellipsis: true,
        },
      ],
      tableKey: 'id',
      actions: ['edit'],
      actionsWidth: 180,
      searchShow: false,
    },
    log: {
      input: {
        show: false,
      },
      select: {
        show: false,
      },
      data: {
        show: false,
      },
      tableColumns: [
        {
          key: 'time',
          title: t('$时间$'),
          ellipsis: true,
          render: (time: string) => (time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '--'),
        },
        {
          key: 'traceId',
          title: 'TraceID',
          ellipsis: true,
        },
        {
          key: 'messageId',
          title: 'MessageID',
          ellipsis: true,
        },
        {
          key: 'payload',
          title: t('$消息内容$'),
          ellipsis: true,
          render: (_text: any, record: any) => {
            return (
              <div
                style={{
                  color: '#1890ff',
                  cursor: 'pointer',
                }}
                onClick={() => {
                  openDetaill(record)
                }}
              >
                {t('$查看$')}
              </div>
            )
          },
        },
        {
          key: 'type',
          title: t('$业务类型$'),
          ellipsis: true,
          render: (text: string) => {
            return logTypeOp.find((item: { value: string }) => item.value === text)?.label
          },
        },
        {
          key: 'code',
          title: t('$消息状态$'),
          ellipsis: true,
          render: (text: number) => {
            return text === 200 ? t('$成功$') : t('$失败$')
          },
        },
      ],
      tableKey: 'did',
      addShow: false,
      searchShow: true,
    },
    subdevice: {
      input: {
        show: true,
        name: 'queryParam',
        placeholder: t('$请输入设备名称或设备ID$'),
      },
      select: {
        show: false,
      },
      data: {
        show: false,
      },
      tableColumns: [
        {
          key: 'deviceName',
          title: t('$设备名称$'),
          ellipsis: true,
        },
        {
          key: 'deviceNumber',
          title: t('$设备ID$'),
          ellipsis: true,
        },
        {
          key: 'did',
          title: t('$系统ID$'),
          ellipsis: true,
        },
        {
          key: 'parentName',
          title: t('$上级网关$'),
          ellipsis: true,
        },
        {
          key: 'productName',
          title: t('$产品$'),
          ellipsis: true,
        },
        {
          key: 'createTime',
          title: t('$创建时间$'),
          ellipsis: true,
          render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
        },
      ],
      tableKey: 'did',
      actions: ['unbind', 'view'],
      actionsWidth: 150,
      addShow: true,
      searchShow: true,
      syncShow: true,
    },
  }
  return map
}
