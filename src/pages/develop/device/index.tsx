/*
 * @Author: liuyue
 * @Date: 2023-08-02 16:13:04
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-24 15:31:16
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { DeviceApi } from '@/api/devlop'
import Main from '@/layouts/main'
import { handleCopyValue } from '@/utils/copy'
import { FuncButton, Title } from '@components'
import { useQuery } from '@tanstack/react-query'
import { Button, Form, Input, Radio, Select, message } from 'antd'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
const DevlopDevice: React.FC = () => {
  const { t } = useTranslation('develop')
  const [form] = Form.useForm()
  const [showTime, setShowTime] = useState(true)
  const [time, setTime] = useState<any>(new Date().getTime().toString())
  useEffect(() => {
    form.setFieldsValue({
      isShowTime: 1,
    })
  }, [form])
  const [basicParams, setBasicParams] = useState<any>({})
  const formSubmit = useCallback(() => {
    const submintKey = ['deviceNumber', 'productKey', 'deviceSecret', 'productSecret', 'signType']
    setBasicParams(form.getFieldsValue(submintKey))
  }, [form])
  const params = useMemo(() => {
    return {
      ...basicParams,
      timestamp: time,
    }
  }, [basicParams, time])
  const [signType, setSignType] = useState('ONE_DEVICE')
  useEffect(() => {
    form.setFieldsValue({
      signType: 'ONE_DEVICE',
    })
  }, [form])
  const onSignTypeChange = useCallback(
    (value: any) => {
      setSignType(value)
      form.setFieldsValue({
        deviceSecret: undefined,
        productSecret: undefined,
      })
      formSubmit()
    },
    [form, formSubmit],
  )
  const onFinish = () => {
    formSubmit()
  }
  const { data: resultData } = useQuery(['productPage', params], async () => {
    if (
      !params.deviceNumber ||
      !params.productKey ||
      (!params.deviceSecret && !params.productSecret)
    ) {
      return {
        account: undefined,
        clientId: undefined,
        password: undefined,
      }
    }
    const res: any = await DeviceApi.getConnectInfo(params)
    return res.data
  })
  useEffect(() => {
    if (resultData) {
      form.setFieldsValue({
        account: resultData?.account,
        clientId: resultData?.clientId,
        password: resultData?.password,
      })
    }
  }, [form, resultData])

  //复制功能
  const onCopy = useCallback(() => {
    form.validateFields().then((values) => {
      handleCopyValue(`
      ${t('$设备鉴权方式$')}：${
        values?.signType === 'ONE_DEVICE' ? t('$一机一密$') : t('$一型一密$')
      }
      ${t('$设备ID$')}：${values?.deviceNumber}
      ${
        values?.signType === 'ONE_DEVICE'
          ? `${t('$设备秘钥$')}：${values?.deviceSecret}`
          : `${t('$产品秘钥$')}：${values?.productSecret}`
      }
      ${t('$产品编码$')}：${values?.productKey}
      ${t('$账号$')}：${values?.account}
      ${t('$密码$')}：${values?.password}
      ClientId：${values?.clientId}
      `)
        .then(() => {
          message.success(t('$复制成功$'))
        })
        .catch(() => {
          message.success(t('$复制失败，请手动复制$'))
        })
    })
  }, [form])
  const onKeyChange = useCallback(
    (e: any) => {
      //截取出英文和数字 下划线和破折号
      const reg = /[a-zA-Z0-9_-]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      const newValue = value.slice(0, 64)
      form.setFieldsValue({
        deviceNumber: newValue,
      })
      formSubmit()
    },
    [form, formSubmit],
  )
  const onValidatorChange = useCallback(
    (e: any, key: string, num?: number) => {
      //截取出英文、数字
      const reg = /[a-zA-Z0-9]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前64个字符
      const newValue = value.slice(0, num || 64)
      form.setFieldsValue({
        [key]: newValue,
      })
      formSubmit()
    },
    [form, formSubmit],
  )
  return (
    <Main>
      <Title />
      <Form form={form} onFinish={onFinish} layout="vertical">
        <Form.Item
          name="signType"
          label={t('$设备鉴权方式$')}
          rules={[
            {
              required: true,
              message: t('$请选择加密类型$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择加密类型$')}
            options={[
              {
                label: t('$一机一密$'),
                value: 'ONE_DEVICE',
              },
              {
                label: t('$一型一密$'),
                value: 'ONE_PRODUCT',
              },
            ]}
            value={signType}
            onChange={onSignTypeChange}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>

        <Form.Item
          name="deviceNumber"
          label={t('$设备ID$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input
            placeholder={t('$请输入设备ID(仅支持英文、数字、下划线和破折号)$')}
            maxLength={64}
            onBlur={(e) => onKeyChange(e)}
            showCount
          />
        </Form.Item>

        {signType === 'ONE_DEVICE' && (
          <Form.Item
            name="deviceSecret"
            label={t('$设备秘钥$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入设备秘钥(仅支持英文和数字)$')}
              maxLength={64}
              onBlur={(e) => onValidatorChange(e, 'deviceSecret')}
              showCount
            />
          </Form.Item>
        )}

        {signType === 'ONE_PRODUCT' && (
          <Form.Item
            name="productSecret"
            label={t('$产品秘钥$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入产品秘钥(仅支持英文和数字)$')}
              maxLength={64}
              onBlur={(e) => onValidatorChange(e, 'productSecret')}
              showCount
            />
          </Form.Item>
        )}

        <Form.Item
          name="productKey"
          label={t('$产品编码$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input
            placeholder={t('$请输入产品编码(仅支持英文和数字)$')}
            maxLength={12}
            onBlur={(e) => onValidatorChange(e, 'productKey', 12)}
            showCount
          />
        </Form.Item>

        <Form.Item
          name="isShowTime"
          label={t('$是否使用时间戳$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Radio.Group
            defaultValue={1}
            onChange={(e) => {
              if (e.target.value === 1) {
                setShowTime(true)
                setTime(new Date().getTime().toString())
              } else {
                setShowTime(false)
                setTime(undefined)
              }

              //time设置为当前时间时间戳
            }}
          >
            <Radio value={1}>{t('$是$')}</Radio>
            <Radio value={0}>{t('$否$')}</Radio>
          </Radio.Group>
        </Form.Item>
        {showTime && (
          <Form.Item name="timestamp" label={t('$时间戳$')}>
            <Input
              placeholder={t('$请输入时间戳$')}
              disabled
              value={time}
              style={{
                width: 'calc(100% - 60px)',
              }}
            />

            <span
              style={{
                color: '#2878ff',
                cursor: 'pointer',
                float: 'right',
              }}
              onClick={() => setTime(new Date().getTime().toString())}
            >
              {t('$刷新$')}
            </span>
          </Form.Item>
        )}
        <Form.Item
          name="clientId"
          label="ClientId"
          rules={[
            {
              required: false,
            },
          ]}
        >
          <Input placeholder="" disabled />
        </Form.Item>
        <Form.Item
          name="account"
          label={t('$账号$')}
          rules={[
            {
              required: false,
            },
          ]}
        >
          <Input placeholder="" disabled />
        </Form.Item>
        <Form.Item
          name="password"
          label={t('$密码$')}
          rules={[
            {
              required: false,
            },
          ]}
        >
          <Input placeholder="" disabled />
        </Form.Item>
      </Form>

      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <FuncButton
          code={['copy']}
          render={{
            copy: (
              <Button type="primary" onClick={onCopy} disabled={!resultData?.clientId}>
                {t('$复制设备连接信息$')}
              </Button>
            ),
          }}
        />
      </div>
    </Main>
  )
}
export default DevlopDevice
