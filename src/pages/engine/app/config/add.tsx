/*
 * @Author: liuyue
 * @Date: 2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2024-06-28 09:26:11
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Icon, Modal } from '@components'
import type { FormInstance } from 'antd'
import { Checkbox, Form, Input, Select, Space, Tooltip, message } from 'antd'
import { AcksOptions, contentTypeOp, encryptionModeOptions, methodOp, typeOptions } from './const'
import { useCallback, useEffect, useState } from 'react'
import { AppApi } from '@/api/engine'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  id?: any
  isView?: boolean
  appOptions?: any
  editData?: any
}
const AddModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  confirmLoading,
  id,
  isView,
  appOptions,
  editData,
}) => {
  const { t } = useTranslation('engine')
  const [type, setType] = useState('AMQP')
  const [isTest, setIsTest] = useState(false)
  // const [encryptionMode, setEncryptionMode] = useState()
  // const [isAppSecret, setIsAppSecret] = useState(false)

  useEffect(() => {
    //新增时
    if (visible && !id && !isView) {
      form.setFieldsValue({
        pubProtocol: 'AMQP',
        username: '',
        password: '',
      })
    }
  }, [form, id, isView, visible])

  // 删除
  const { mutate: onConnectTest, isLoading } = useMutation(
    ['ConnectTest'],
    async (param: any) => {
      const res = await AppApi.connectTest(param)
      return {
        code: res.code,
        data: res.data,
      }
    },
    {
      onSuccess: ({ code, data }) => {
        if (code !== 200) {
          return
        }
        if (code === 200 && !!data) {
          message.success(t('$连接成功$'))
        }
        if (code === 200 && !data) {
          message.error(t('$连接失败$'))
        }
      },
    },
  )
  useEffect(() => {
    //编辑和查看
    if (visible && id && editData) {
      form.setFieldsValue({
        pubProtocol: editData?.pubProtocol,
        appKey: editData?.appKey,
        username: editData?.param?.username,
        password: editData?.param?.password,
        host: editData?.param?.host,
        vhost: editData?.param?.vhost,
        exchangeName: editData?.param?.exchangeName,
        topic: editData?.param?.topic,
        acks: editData?.param?.acks,
        groupName: editData?.param?.groupName,
        method: editData?.param?.method,
        contentType: editData?.param?.contentType,
        path: editData?.param?.path,
        clientId: editData?.param?.clientId,
        authPluginClassName: editData?.param?.authPluginClassName,
        authParams: editData?.param?.authParams,
      })
      setType(editData?.pubProtocol)
    }
  }, [editData, form, id, visible])
  useEffect(() => {
    if (!visible) {
      setType('AMQP')
      setIsTest(false)
      // setEncryptionMode(undefined)
      // setIsAppSecret(false)
    }
  }, [editData, form, id, visible])
  const onFormFinish = (value: any) => {
    console.log(value, '----')
    const params = {
      pubProtocol: value?.pubProtocol,
      appKey: value?.appKey,
      appName: id
        ? editData?.appName
        : appOptions?.filter((item: any) => item.value === value?.appKey)?.[0]?.label,
      param: {
        username: value?.username,
        password: value?.password,
        host: value?.host,
        vhost: value?.vhost,
        exchangeName: value?.exchangeName,
        topic: value?.topic,
        acks: value?.acks,
        groupName: value?.groupName,
        method: value?.method,
        contentType: value?.contentType,
        path: value?.path,
        clientId: value?.clientId,
        authPluginClassName: value?.authPluginClassName,
        authParams: value?.authParams,
      },
    }
    if (isTest) {
      onConnectTest(params)
    } else {
      onFinish?.({
        ...params,
        id: id || undefined,
      })
    }
  }
  const onStrChange = useCallback(
    (e: any, types: string, maxLength: any) => {
      //截取出中文、英文和数字
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9\.\-\/\#\(\（\)\）]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前maxLength个字符
      const newValue = value.slice(0, maxLength)
      const op: any = {}
      op[types] = newValue
      form.setFieldsValue(op)
    },
    [form],
  )
  const onAMQPStrChange = useCallback(
    (e: any, types: string, maxLength: any) => {
      //截取出字母、数字、分隔符-，下划线_ ，点号 . ，/，#
      const reg = /[a-zA-Z0-9\.\-\/\#\_]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前maxLength个字符
      const newValue = value.slice(0, maxLength)
      const op: any = {}
      op[types] = newValue
      form.setFieldsValue(op)
    },
    [form],
  )
  const onKafkaOrRocketMQStrChange = useCallback(
    (e: any, types: string, maxLength: any) => {
      //截取出字母、数字、“-”及“_” “/”
      const reg = /[a-zA-Z0-9\-\_\/]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前maxLength个字符
      const newValue = value.slice(0, maxLength)
      const op: any = {}
      op[types] = newValue
      form.setFieldsValue(op)
    },
    [form],
  )
  const hostValidator = (_rule: any, v: any) => {
    if (!v) {
      return Promise.reject(new Error(t('$请输入地址$')))
    }
    const ary = v?.split(',')
    const num = ary?.filter((item: string | string[]) => !item?.includes(':'))?.length
    if (num && num > 0) {
      return Promise.reject(new Error(t('$请按照ip:port格式输入，多个地址需用逗号分隔)$')))
    }
    return Promise.resolve()
  }
  const strNumValidator = (_rule: any, v: any) => {
    if (!v) {
      if (_rule?.field === 'topic') {
        return Promise.reject(new Error(t('$请输入Topic$')))
      }
      if (_rule?.field === 'groupName') {
        return Promise.resolve()
      }
    }
    if (v?.length < 3 || v?.length > 64) {
      return Promise.reject(new Error(t('$字符限制3-64$')))
    }
    return Promise.resolve()
  }
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      width={700}
      title={isView ? t('$查看配置$') : !!id ? t('$编辑配置$') : t('$新增配置$')}
      confirmLoading={confirmLoading}
      bodyStyle={{
        padding: '40px 100px',
      }}
      footer={
        isView ? (
          <Button key="back" onClick={onCancel}>
            {t('$关闭$')}
          </Button>
        ) : (
          <div>
            <Button className="ant-btn" onClick={onCancel}>
              {t('$取消$')}
            </Button>
            <Button
              className="ant-btn ant-btn-primary"
              onClick={() => {
                setIsTest(false)
                form.submit()
              }}
            >
              {t('$确定$')}
            </Button>
            <Button
              className="ant-btn ant-btn-primary"
              onClick={() => {
                setIsTest(true)
                form.submit()
              }}
              loading={isLoading}
            >
              {t('$连接测试$')}
            </Button>
          </div>
        )
      }
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical" disabled={isView}>
        <Form.Item
          name="pubProtocol"
          label={t('$配置类型$')}
          rules={[
            {
              required: true,
              message: t('$请选择配置类型$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择配置类型$')}
            options={typeOptions}
            defaultValue={'AMQP'}
            allowClear
            showSearch
            optionFilterProp="label"
            value={type}
            onChange={(e: any) => setType(e)}
          />
        </Form.Item>

        <Form.Item
          name="appKey"
          label={t('$应用$')}
          rules={[
            {
              required: true,
              message: t('$请选择应用$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择应用$')}
            options={appOptions}
            disabled={!!id || isView}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>

        {type !== 'Http' && type !== 'Pulsar' && (
          <div>
            <Form.Item
              name="username"
              label={t('$账号$')}
              rules={[
                {
                  required: type === 'AMQP' || type === 'MQTT',
                },
              ]}
            >
              <Input
                placeholder={t('$请输入账号(支持中英文和数字及-（）/ . #)$')}
                maxLength={32}
                onBlur={(e) => onStrChange(e, 'username', 32)}
                showCount
              />
            </Form.Item>

            <Form.Item
              name="password"
              label={t('$密码$')}
              rules={[
                {
                  required: type === 'AMQP' || type === 'MQTT',
                },
              ]}
            >
              <Input.Password placeholder={t('$请输入密码$')} maxLength={32} showCount />
            </Form.Item>
          </div>
        )}

        {type === 'Http' && (
          <div>
            <Form.Item
              name="method"
              label={t('$请求方式$')}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Select
                placeholder={t('$请选择请求方式$')}
                options={methodOp}
                allowClear
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>

            <Form.Item
              name="contentType"
              label="Content-Type"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Select
                placeholder={t('$请选择Content-Type$')}
                options={contentTypeOp}
                allowClear
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
          </div>
        )}

        <Form.Item
          name="host"
          label={type === 'Pulsar' ? 'Service URL' : t('$地址$')}
          rules={[
            {
              required: true,
              validator: hostValidator,
            },
          ]}
        >
          <Input
            placeholder={t('$请输入地址(ip:port格式，多个需用逗号分隔)$')}
            maxLength={100}
            showCount
          />
        </Form.Item>

        {type === 'AMQP' && (
          <Form.Item
            name="vhost"
            label="vhost"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入vhost(支持英文和数字及- _ / . #)$')}
              maxLength={32}
              onBlur={(e) => onAMQPStrChange(e, 'vhost', 32)}
              showCount
            />
          </Form.Item>
        )}
        {type === 'AMQP' && (
          <Form.Item
            name="exchangeName"
            label="exchangeName"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入exchangeName(支持英文和数字及- _ / . #)$')}
              maxLength={32}
              onBlur={(e) => onAMQPStrChange(e, 'exchangeName', 32)}
              showCount
            />
          </Form.Item>
        )}

        {(type === 'Kafka' || type === 'RocketMQ' || type === 'MQTT' || type === 'Pulsar') && (
          <Form.Item
            name="topic"
            label="Topic"
            rules={[
              {
                required: true,
                validator: strNumValidator,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入Topic(支持英文和数字及- _ /)$')}
              maxLength={64}
              minLength={3}
              onBlur={(e) => onKafkaOrRocketMQStrChange(e, 'topic', 64)}
              showCount
            />
          </Form.Item>
        )}
        {type === 'Kafka' && (
          <Form.Item
            name="acks"
            label="Acks"
            rules={[
              {
                required: true,
                message: t('$请选择Acks$'),
              },
            ]}
          >
            <Select
              placeholder={t('$请选择Acks$')}
              options={AcksOptions}
              allowClear
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>
        )}
        {type === 'RocketMQ' && (
          <Form.Item
            name="groupName"
            label="Group"
            rules={[
              {
                required: false,
                validator: strNumValidator,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入Group(支持英文和数字及- _)$')}
              maxLength={64}
              minLength={3}
              onBlur={(e) => onKafkaOrRocketMQStrChange(e, 'groupName', 64)}
              showCount
            />
          </Form.Item>
        )}

        {type === 'Http' && (
          <div>
            <Form.Item
              name="path"
              label={t('$请求路径$')}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input
                placeholder={t('$请输入请求路径(支持中英文和数字及-（）/ . #)$')}
                maxLength={100}
                showCount
                onBlur={(e) => onStrChange(e, 'path', 100)}
              />
            </Form.Item>

            {/* <Form.Item name="signType" label="加密方式" rules={[{ required: false }]}>
              <Select
                placeholder="请选择加密方式"
                options={encryptionModeOptions}
                allowClear
                showSearch
                optionFilterProp="label"
                value={encryptionMode}
                onChange={(e: any) => setEncryptionMode(e)}
              />
             </Form.Item>
              {encryptionMode && (
              <Space direction="vertical">
                <Form.Item name="secretKey" label="加密密钥" rules={[{ required: true }]}>
                  <Input
                    placeholder="请输入地址加密密钥"
                    maxLength={100}
                    showCount
                    onBlur={(e) => onStrChange(e, 'secretKey', 100)}
                    disabled={!!isAppSecret}
                  />
                </Form.Item>
                <Checkbox
                  value={isAppSecret}
                  onChange={(e) => {
                    if (!!e.target.checked) {
                      form.resetFields(['secretKey'])
                    }
                    setIsAppSecret(e.target.checked)
                  }}
                >
                  固定使用appSecret作为密钥
                </Checkbox>
              </Space>
             )} */}
          </div>
        )}

        {type === 'MQTT' && (
          <Form.Item
            name="clientId"
            label="ClientID"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入ClientID(支持中英文和数字及-（）/ . #)$')}
              maxLength={64}
              showCount
              onBlur={(e) => onStrChange(e, 'clientId', 64)}
            />
          </Form.Item>
        )}

        {type === 'Pulsar' && (
          <>
            <Form.Item
              name="authPluginClassName"
              label="AuthPluginClassName"
              rules={[
                {
                  required: false,
                },
              ]}
            >
              <Input placeholder={t('$请输入$')} maxLength={100} showCount />
            </Form.Item>

            <Form.Item
              name="authParams"
              label="AuthParams"
              rules={[
                {
                  required: false,
                },
              ]}
            >
              <Input.TextArea rows={4} placeholder={t('$请输入$')} maxLength={350} showCount />
            </Form.Item>
          </>
        )}
      </Form>
    </Modal>
  )
}
export default AddModal
