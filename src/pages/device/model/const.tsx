/*
 * @Author:  liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-18 17:22:55
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import type { ProductNodeType, ProductStatus } from '@/constans/product'
import { ProductStatusColorMap, ProductStatusMap } from '@/constans/product'
import { ProductNodeTypeMap } from '@/constans/product'
import dayjs from 'dayjs'

//可配置得协议
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
import PointStatus from '@/components/status/point'
import { DeviceStatusColorMap, DeviceStatusMap } from '@/constans/device'
import { generateMapToOptions } from '@/utils/tools'
type i18nKey = i18nKeys<'device'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'device',
  })
}
// export const connectList = ['Bacnet', 'OPCUA', 'Modbus', 'OPCDA']
export const connectList: any = []

export const valueTypeOp = [
  {
    label: t('$整型$'),
    value: 'INT',
  },
  {
    label: t('$单精度浮点型$'),
    value: 'FLOAT',
  },
  {
    label: t('$双精度浮点型$'),
    value: 'DOUBLE',
  },
  {
    label: t('$布尔型$'),
    value: 'BOOL',
  },
  {
    label: t('$枚举型$'),
    value: 'ENUM',
  },
  {
    label: t('$透传$'),
    value: 'RAW',
  },
  {
    label: t('$文本类型$'),
    value: 'TEXT',
  },
  {
    label: t('$日期数据类型$'),
    value: 'DATE',
  },
  {
    label: t('$JSON对象$'),
    value: 'STRUCT',
  },
  {
    label: t('$数组$'),
    value: 'ARRAY',
  },
]
export const modelTypeOp = [
  {
    label: t('$属性$'),
    value: 'property',
  },
  {
    label: t('$服务$'),
    value: 'service',
  },
  {
    label: t('$事件$'),
    value: 'event',
  },
]
export const serverTypeOp = [
  {
    label: t('$同步$'),
    value: 'SYNC',
  },
  {
    label: t('$异步$'),
    value: 'ASYNC',
  },
]
export const eventTypeOp = [
  {
    label: t('$信息$'),
    value: 'INFO',
  },
  {
    label: t('$故障$'),
    value: 'FAULT',
  },
  {
    label: t('$告警$'),
    value: 'ALARM',
  },
]
export const _columns = [
  {
    key: 'productName',
    title: t('$产品名称$'),
    ellipsis: true,
  },
  {
    key: 'productKey',
    title: t('$产品编码$'),
    ellipsis: true,
  },
  {
    key: 'productTypeName',
    title: t('$产品分类$'),
    ellipsis: true,
  },
  {
    key: 'productStatus',
    title: t('$发布状态$'),
    ellipsis: true,
    render: (text: ProductStatus) => {
      return !!ProductStatusMap.get(text) ? (
        <PointStatus color={ProductStatusColorMap.get(text)} label={ProductStatusMap.get(text)} />
      ) : (
        '--'
      )
    },
  },
  {
    key: 'tags',
    title: t('$标签$'),
    ellipsis: true,
    render: (text: any) => {
      return text?.map((item: any) => item.tagName).join(',')
    },
  },
  {
    key: 'deviceCount',
    title: t('$关联设备数量$'),
    ellipsis: true,
  },
  {
    key: 'productModel',
    title: t('$型号$'),
    ellipsis: true,
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
  {
    key: 'productDesc',
    title: t('$说明$'),
    ellipsis: true,
  },
  {
    key: 'nodeType',
    title: t('$节点类型$'),
    ellipsis: true,
    render: (text: ProductNodeType) => {
      return ProductNodeTypeMap.get(text) ?? '--'
    },
  },
]
export const basicInfo = [
  {
    label: t('$产品名称$'),
    value: 'productName',
  },
  {
    label: t('$产品编码$'),
    value: 'productKey',
  },
  {
    label: t('$发布状态$'),
    value: 'productStatus',
  },
  {
    label: t('$节点类型$'),
    value: 'nodeType',
  },
  {
    label: t('$数据上报周期$'),
    value: 'productDataReportPeriod',
  },
  {
    label: t('$连接协议$'),
    value: 'productConnectType',
  },
  {
    label: t('$标签$'),
    value: 'tags',
  },
  {
    label: t('$创建时间$'),
    value: 'createTime',
  },
  {
    label: t('$修改时间$'),
    value: 'updateTime',
  },
  {
    label: t('$厂商$'),
    value: 'productManufacturer',
  },
  {
    label: t('$说明$'),
    value: 'productDesc',
  },
  {
    label: t('$产品分类$'),
    value: 'productTypeName',
  },
  {
    label: t('$型号$'),
    value: 'productModel',
  },
]
export const devicecolumns = [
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
    key: 'deviceSecret',
    title: t('$设备密钥$'),
    ellipsis: true,
  },
  {
    key: 'onlineStatus',
    title: t('$在线状态$'),
    ellipsis: true,
    render: (text: any) => {
      return DeviceStatusMap.get(text) ? (
        <PointStatus color={DeviceStatusColorMap.get(text)} label={DeviceStatusMap.get(text)} />
      ) : (
        '--'
      )
    },
  },
  {
    key: 'projectName',
    title: t('$所属项目$'),
    ellipsis: true,
  },
]
export const appcolumns = [
  {
    key: 'type',
    title: t('$订阅类型$'),
    ellipsis: true,
    render: () => {
      return 'AMQP'
    },
  },
  {
    key: 'appName',
    title: t('$第三方应用$'),
    ellipsis: true,
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
]
export const parameterColumns = [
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
]
export const _detailcolumns = [
  {
    key: 'type',
    title: t('$功能类型$'),
    ellipsis: true,
    render: (text: ProductStatus) => {
      return modelTypeOp.filter((item) => item.value === text)[0]?.label
    },
  },
  {
    key: 'name',
    title: t('$名称$'),
    ellipsis: true,
  },
  {
    key: 'identifier',
    title: t('$标识符$'),
    ellipsis: true,
  },
  {
    key: 'dataType',
    title: t('$数据类型$'),
    ellipsis: true,
    render: (text: string) => {
      return valueTypeOp.filter((item) => item.value === text)[0]?.label
    },
  },
  {
    key: 'dataSpecs',
    title: t('$数据定义$'),
    ellipsis: true,
    render: (text: string) => {
      return text
    },
  },
  {
    key: 'desc',
    title: t('$说明$'),
    ellipsis: true,
  },
]
// INPUT_STATUS_R("离散量输入（只读，0x02）"),
// COIL_STATUS_R("线圈状态（只读，0x01）"),
// COIL_STATUS_RW("线圈状态（读写，读取0x01，写入0x05）"),

// COIL_STATUS_MULTI_RW("线圈状态（读写，读取0x01，写入0x0F）"),
// COIL_STATUS_W("线圈状态（只写，0x05）"),
// COIL_STATUS_MULTI_W("线圈状态（只写，0x0F）"),\

// HOLDING_REGISTER_R("保持寄存器（只读，0x03）"),
// HOLDING_REGISTER_RW("保持寄存器（读写，读取0x03，写入0x06）"),
// HOLDING_REGISTER_MULTI_RW("保持寄存器（读写，读取0x03，写入0x10）"),
// HOLDING_REGISTER_W("保持寄存器（只写，0x06）"),
// HOLDING_REGISTER_MULTI_W("保持寄存器（只写，0x10）"),
// INPUT_REGISTER_R("输入寄存器（只读，0x04）"),

//操作类型
export const regTypeOp = [
  {
    label: t('$离散量输入（只读，0x02）$'),
    value: 'INPUT_STATUS_R',
  },
  {
    label: t('$线圈状态（只读，0x01）$'),
    value: 'COIL_STATUS_R',
  },
  {
    label: t('$线圈状态（读写，读取0x01，写入0x05）$'),
    value: 'COIL_STATUS_RW',
  },
  {
    label: t('$线圈状态（读写，读取0x01，写入0x0F）$'),
    value: 'COIL_STATUS_MULTI_RW',
  },
  {
    label: t('$线圈状态（只写，0x05）$'),
    value: 'COIL_STATUS_W',
  },
  {
    label: t('$线圈状态（只写，0x0F）$'),
    value: 'COIL_STATUS_MULTI_W',
  },
  {
    label: t('$保持寄存器（只读，0x03）$'),
    value: 'HOLDING_REGISTER_R',
  },
  {
    label: t('$保持寄存器（读写，读取0x03，写入0x06）$'),
    value: 'HOLDING_REGISTER_RW',
  },
  {
    label: t('$保持寄存器（读写，读取0x03，写入0x10）$'),
    value: 'HOLDING_REGISTER_MULTI_RW',
  },
  {
    label: t('$保持寄存器（只写，0x06）$'),
    value: 'HOLDING_REGISTER_W',
  },
  {
    label: t('$保持寄存器（只写，0x10）$'),
    value: 'HOLDING_REGISTER_MULTI_W',
  },
  {
    label: t('$输入寄存器（只读，0x04）$'),
    value: 'INPUT_REGISTER_R',
  },
]
export const reportTypeOp = [
  {
    label: t('$定时上报$'),
    value: 'PERIOD_REPORT',
  },
  {
    label: t('$变化上报$'),
    value: 'CHANGE_REPORT',
  },
]
export const connectMap: any = {
  /** 直连设备 */
  DIRECT: 'DIRECT_DEVICE_CONNECT_TYPE',
  /** GATEWAY */
  GATEWAY: 'GATEWAY_CONNECT_TYPE',
  /** SUBDEVICE */
  SUBDEVICE: 'SUB_DEVICE_CONNECT_TYPE',
}
export const _extendData: any = [
  {
    sort: 1,
    code: 'regType',
    name: t('$操作类型$'),
    required: true,
    type: 'enum',
    typeDesc: {
      INPUT_STATUS_R: t('$离散量输入（只读，0x02）$'),
      COIL_STATUS_R: t('$线圈状态（只读，0x01）$'),
      COIL_STATUS_RW: t('$线圈状态（读写，读取0x01，写入0x05）$'),
      COIL_STATUS_MULTI_RW: t('$线圈状态（读写，读取0x01，写入0x0F）$'),
      COIL_STATUS_W: t('$线圈状态（只写，0x05）$'),
      COIL_STATUS_MULTI_W: t('$线圈状态（只写，0x0F）$'),
      HOLDING_REGISTER_R: t('$保持寄存器（只读，0x03）$'),
      HOLDING_REGISTER_RW: t('$保持寄存器（读写，读取0x03，写入0x06）$'),
      HOLDING_REGISTER_MULTI_RW: t('$保持寄存器（读写，读取0x03，写入0x10）$'),
      HOLDING_REGISTER_W: t('$保持寄存器（只写，0x06）$'),
      HOLDING_REGISTER_MULTI_W: t('$保持寄存器（只写，0x10）$'),
      INPUT_REGISTER_R: t('$输入寄存器（只读，0x04）$'),
    },
  },
  {
    sort: 2,
    code: 'regAddr',
    name: t('$寄存器地址$'),
    required: true,
    tips: t('$寄存器地址范围 1-65536 (PLC组态地址规范)$'),
    type: 'int',
    typeDesc: {
      min: '1',
      max: '65536',
    },
  },
  {
    sort: 3,
    code: 'fieldType',
    name: t('$原始数据类型$'),
    required: true,
    type: 'enum',
    typeDesc: {
      int16: 'int16',
      uint16: 'uint16',
      int32: 'int32',
      uint32: 'uint32',
      int64: 'int64',
      uint64: 'uint64',
      float: 'float',
      double: 'double',
      bool: 'bool',
      string: 'string',
      customized_size: 'customized size',
    },
  },
  {
    sort: 4,
    code: 'valueRange',
    name: t('$取值范围$'),
    required: false,
    type: 'range',
    typeDesc: {
      min: {
        sort: 1,
        type: 'number',
        required: false,
        typeDesc: {},
      },
      max: {
        sort: 2,
        type: 'number',
        required: false,
        typeDesc: {},
      },
    },
  },
  {
    sort: 5,
    code: 'deviceMode',
    name: t('$主从号$'),
    required: true,
    type: 'enum',
    defaultVal: 'follwer',
    typeDesc: {
      leader: t('$主机$'),
      follwer: t('$从机$'),
    },
  },
  {
    sort: 6,
    code: 'swapReg',
    name: t('$交换寄存器顺序$'),
    required: true,
    type: 'enum',
    defaultVal: '0',
    typeDesc: {
      '0': 'false',
      '1': 'true',
    },
  },
  {
    sort: 7,
    code: 'swapByteInReg',
    name: t('$交换寄存器内高低字节$'),
    required: true,
    type: 'enum',
    defaultVal: '0',
    typeDesc: {
      '0': 'false',
      '1': 'true',
    },
  },
  {
    sort: 8,
    code: 'transferExp',
    name: t('$转换公式$'),
    required: true,
    type: 'linkCell',
    defaultVal: '1',
    typeDesc: {
      '0': {
        label: t('$无$'),
        items: [],
      },
      '1': {
        label: 'y=ax+b',
        items: [
          {
            sort: 1,
            name: 'a',
            code: 'a',
            type: 'number',
            defaultVal: '1',
            required: true,
          },
          {
            sort: 2,
            name: 'b',
            code: 'b',
            type: 'number',
            defaultVal: '0',
            required: true,
          },
        ],
      },
      '2': {
        label: 'y=ax²+b',
        items: [
          {
            sort: 1,
            name: 'a',
            code: 'a',
            type: 'number',
            defaultVal: '1',
            required: true,
          },
          {
            sort: 2,
            name: 'b',
            code: 'b',
            type: 'number',
            defaultVal: '0',
            required: true,
          },
        ],
      },
      '3': {
        label: t('$0表示（）；1表示（）$'),
        items: [
          {
            sort: 1,
            name: '0',
            code: '0',
            type: 'text',
            required: true,
            typeDesc: {
              regExp: '^[A-Za-z0-9_\\-\\u4e00-\\u9fa5]{1,30}$',
              regExpTips: t('$限中英文及数字，最大30字符$'),
            },
          },
          {
            sort: 2,
            name: '1',
            code: '1',
            type: 'text',
            required: true,
            typeDesc: {
              regExp: '^[A-Za-z0-9_\\-\\u4e00-\\u9fa5]{1,30}$',
              regExpTips: t('$限中英文及数字，最大30字符$'),
            },
          },
        ],
      },
    },
  },
  {
    sort: 9,
    code: 'reportType',
    name: t('$数据上报方式$'),
    required: true,
    type: 'enum',
    typeDesc: {
      PERIOD_REPORT: t('$定时上报$'),
      CHANGE_REPORT: t('$变化上报$'),
    },
  },
]

export enum PROPERTY_SOURCE {
  DEVICE = 'DEVICE',
  RULE = 'RULE',
}

export const PROPERTY_SOURCE_MAP = new Map([
  [PROPERTY_SOURCE.DEVICE, t('$设备$')],
  [PROPERTY_SOURCE.RULE, t('$规则$')],
])
export const PROPERTY_SOURCE_LIST = generateMapToOptions(PROPERTY_SOURCE_MAP)

export enum WINDOW_TYPE {
  NONE = 'NONE',
  TIME = 'TIME',
  FREQUENCY = 'BATCH',
}

export const WINDOW_TYPE_MAP = new Map([
  [WINDOW_TYPE.NONE, t('$无$')],
  [WINDOW_TYPE.TIME, t('$时间窗口$')],
  [WINDOW_TYPE.FREQUENCY, t('$频率窗口$')],
])

export const WINDOW_TYPE_LIST = generateMapToOptions(WINDOW_TYPE_MAP)

export enum AGGREGATE_FUNCTION {
  AVERAGE = 'AVERAGE',
  SUM = 'SUM',
  COUNT = 'COUNT',
  MAX = 'MAX',
  MIN = 'MIN',
  INITIAL = 'INITIAL',
  LATEST = 'LATEST',
  RANGE = 'RANGE',
  MEDIAN = 'MEDIAN',
  GEOMETRIC_MEAN = 'GEOMETRIC_MEAN',
  ARITHMETIC_MEAN = 'ARITHMETIC_MEAN',
  VARIANCE = 'VARIANCE',
  STANDARD_DEVIATION = 'STANDARD_DEVIATION',
  SLOPE = 'SLOPE',
}

export const AGGREGATE_FUNCTION_MAP = new Map([
  [AGGREGATE_FUNCTION.AVERAGE, t('$平均值$')],
  [AGGREGATE_FUNCTION.SUM, t('$求和$')],
  [AGGREGATE_FUNCTION.COUNT, t('$计数$')],
  [AGGREGATE_FUNCTION.MAX, t('$最大值$')],
  [AGGREGATE_FUNCTION.MIN, t('$最小值$')],
  [AGGREGATE_FUNCTION.INITIAL, t('$最初值$')],
  [AGGREGATE_FUNCTION.LATEST, t('$最近值$')],
  [AGGREGATE_FUNCTION.RANGE, t('$方差$')],
  [AGGREGATE_FUNCTION.MEDIAN, t('$中位数$')],
  [AGGREGATE_FUNCTION.GEOMETRIC_MEAN, t('$几何平均值$')],
  [AGGREGATE_FUNCTION.ARITHMETIC_MEAN, t('$算术平均值$')],
  [AGGREGATE_FUNCTION.VARIANCE, t('$方差值$')],
  [AGGREGATE_FUNCTION.STANDARD_DEVIATION, t('$标准差$')],
  [AGGREGATE_FUNCTION.SLOPE, t('$倾斜率$')],
])

export const AGGREGATE_FUNCTION_LIST = generateMapToOptions(AGGREGATE_FUNCTION_MAP)
