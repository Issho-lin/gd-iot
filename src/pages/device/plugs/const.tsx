/*
 * @Author: liuyue
 * @Date: 2023-10-23 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 10:35:50
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'device'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'device',
  })
}
import icon1 from './1.svg'
import icon2 from './2.svg'
import icon3 from './3.svg'
import icon4 from './4.svg'
import PointStatus from '@/components/status/point'
export const stateOptions = [
  {
    value: 'DEPLOYED',
    label: t('$已部署$'),
  },
  {
    value: 'NONE_DEPLOY',
    label: t('$未部署$'),
  },
  {
    value: 'DEPLOY_FAILED',
    label: t('$部署失败$'),
  },
]

const StatusColorMap = new Map([
  ['NONE_DEPLOY', 'grey'],
  ['DEPLOYED', 'green'],
  ['DEPLOY_FAILED', 'red'],
])

export const typeOptions = [
  {
    value: 'ENCODE',
    label: t('$编码$'),
  },
  {
    value: 'DECODE',
    label: t('$解码$'),
  },
]
export const _columns = [
  {
    key: 'productName',
    title: t('$产品名称$'),
    ellipsis: true,
  },
  {
    key: 'status',
    title: t('$插件状态$'),
    ellipsis: true,
    render: (text: any) => {
      return !!text ? (
        <PointStatus
          color={StatusColorMap.get(text)}
          label={stateOptions?.filter((item) => item.value === text)?.[0]?.label}
        />
      ) : (
        '--'
      )
    },
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
  {
    key: 'lastDeployTs',
    title: t('$部署时间$'),
    ellipsis: true,
    render: (time: string) => (time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '--'),
  },
  {
    key: 'topic',
    title: t('$绑定的topic$'),
    ellipsis: true,
  },
]
export const encode = `
/**
* encode函数：将iot平台协议转为设备协议
* 
* 数据流向：iot平台 ----> 设备
* 调用时机：服务调用、属性设置、属性上报响应、事件上报响应
* 
* @param jsonString 平台侧标准协议的json字符串
* @returns 返回byte数组、字符串（字符串将默认转成utf8的byte数组）
*/
function encode(jsonString) {
   /**
   iot平台属性上报响应：
   {
       "id":"1",  
       "code":200,
       "msg":"success",
       "method":"property.post_reply"
   }

   设备数据：
   {
       "res": 200
   }
   */
   const input = JSON.parse(jsonString);
   const output = {
       res: input.code
   }
   return JSON.stringify(output);
}`
export const decode = `
/**
* decode函数：将设备协议转为iot平台协议
* 
* 数据流向：设备 ----> iot平台
* 调用时机：属性上报、事件上报、服务调用响应、属性设置响应

* @param inputBytes 
* @param topic 目前固定为/thing/{productKey}/{devNumber}/down
* @returns 返回符合iot标准协议的json字符串
*/
function decode(inputBytes, topic) {
   // js运行环境提供了一个stringUtils，方便将utf8 byte[]和字符串做转换
   // stringUtils.utf8ByteToString: utf8 byte[] -> string
   // stringUtils.stringToUtf8Byte: string -> utf8 byte[]
   const str = stringUtils.utf8ByteToString(inputBytes);

   /**
   设备原数据：
   {
       "v1": 23.5,
       "v2": "100"
   }

   iot平台属性上报：
   {
       "id":"1",
       "method":"property.post",
       "params":{
           "temperature": 23.5,
           "humidity": 100
       },
       "time": 1683624930440
   }
    */
   const input = JSON.parse(str);
   const output = {
       id: "1",
       method: "property.post",
       params: {
           temperature: input.v1,
           humidity: parseFloat(input.v2)
       },
       time: Date.now()
   };

   return JSON.stringify(output);
}`
export const _topicColumns = [
  {
    key: 'topic',
    title: 'topic',
    ellipsis: true,
  },
  {
    key: 'productKey',
    title: t('$产品编码$'),
    ellipsis: true,
  },
  {
    key: 'topicMethod',
    title: t('$主题方式$'),
    ellipsis: true,
    render: (text: string) =>
      !!text ? (text === 'subscribe' ? t('$订阅主题$') : t('$发布主题$')) : '--',
  },
  {
    key: 'identify',
    title: t('$事件，服务标识符$'),
    ellipsis: true,
  },
]
export const datas = {
  nodes: [
    {
      id: 'begin',
      label: t('$流程\n开始$'),
      type: 'begin',
      status: 'nomal',
      size: [52, 52],
      style: {
        fill: '#F4F8FF',
        stroke: '#F4F8FF',
      },
      labelCfg: {
        style: {
          fill: '#67A5F9',
          fontSize: 14,
        },
      },
    },
    {
      id: 'product',
      label: t('$产品$'),
      status: 'nomal',
      shape: 'modelRect',
      stateIcon: {
        show: false,
      },
      logoIcon: {
        show: true,
        img: icon1,
      },
    },
    {
      id: 'script',
      label: t('$插件脚本$'),
      status: 'disable',
      shape: 'modelRect',
      stateIcon: {
        show: false,
        offset: -20,
        width: 20,
        height: 20,
      },
      logoIcon: {
        show: true,
        img: icon2,
      },
    },
    {
      id: 'type',
      label: t('$解码$'),
      status: 'disable',
      shape: 'modelRect',
      stateIcon: {
        show: false,
      },
      logoIcon: {
        show: true,
        img: icon3,
      },
    },
    {
      id: 'code',
      label: t('$调试$'),
      status: 'disable',
      shape: 'modelRect',
      stateIcon: {
        show: false,
      },
      logoIcon: {
        show: true,
        img: icon4,
        width: 16,
        height: 16,
      },
    },
    {
      id: 'end',
      label: t('$流程\n结束$'),
      type: 'end',
      status: 'disable',
      stateIcon: {
        show: false,
      },
      size: [48, 48],
      style: {
        fill: '#F4F8FF',
        stroke: '#F4F8FF',
      },
      labelCfg: {
        style: {
          fill: '#67A5F9',
          fontSize: 14,
        },
      },
    },
  ],
  edges: [
    {
      source: 'begin',
      target: 'product',
    },
    {
      source: 'product',
      target: 'script',
    },
    {
      source: 'script',
      target: 'type',
    },
    {
      source: 'type',
      target: 'code',
    },
    {
      source: 'code',
      target: 'end',
    },
  ],
}
