/*
 * @Author: linqibin
 * @Date: 2023-05-12 17:40:11
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-18 17:28:02
 * @Description: 修改密码
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { UserApi } from '@api'
import { Button, Icon, Modal } from '@components'
import { useUserStore } from '@store/user'
import { useMutation } from '@tanstack/react-query'
import { Form, Input, Tooltip } from 'antd'
import md5 from 'md5'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
const UpdatePassword: React.FC<{
  visible: boolean
  success: any
}> = ({ visible, success }) => {
  const { t } = useTranslation('login')
  useEffect(() => {
    console.log(visible, 'visible')
  }, [visible])
  const [userInfo] = useUserStore((state) => [state.userInfo])
  const [form] = Form.useForm()
  const newValidator = (_rules: any, value: any) => {
    const oldPass = form.getFieldValue('oldPass')
    const lowercaseRegex = /[a-z]/
    const uppercaseRegex = /[A-Z]/
    const digitRegex = /[0-9]/
    const specialCharRegex = /[\~\!\@\#\$\%\^\&\*\(\)\-\_\=\+\|\[\{\}\]\;\:\'\"\,\<\.\>\/\?\\ ]/
    if (!value) {
      return Promise.reject(new Error(t('$请输入新密码$')))
    } else if (value.length < 8) {
      return Promise.reject(new Error(t('$密码长度不小于8位$')))
    } else if (!lowercaseRegex.test(value)) {
      return Promise.reject(new Error(t('$至少包含一个小写字母$')))
    } else if (!uppercaseRegex.test(value)) {
      return Promise.reject(new Error(t('$至少包含一个大写字母$')))
    } else if (!digitRegex.test(value)) {
      return Promise.reject(new Error(t('$至少包含一个数字$')))
    } else if (!specialCharRegex.test(value)) {
      return Promise.reject(
        new Error(t('$至少包含一个特殊字符(~!@#$%^&*()-_=+|[{ }];:\'"<.>/?和空格)$')),
      )
    } else if (value === oldPass) {
      return Promise.reject(new Error(t('$新密码不能与原始密码相同$')))
    } else if (value === userInfo?.loginName) {
      return Promise.reject(new Error(t('$新密码不能与帐号ID相同$')))
    }
    return Promise.resolve()
  }
  const confirmValidator = (_rules: any, value: any) => {
    const newPass = form.getFieldValue('newPass')
    if (!value) {
      return Promise.reject(new Error(t('$请输入确认密码$')))
    } else if (value !== newPass) {
      return Promise.reject(new Error(t('$两次密码输入不一致$')))
    }
    return Promise.resolve()
  }

  //   修改密码
  const { mutate, isLoading } = useMutation(
    ['updatePassword'],
    async (params: UserApi.ReqUpdateUserPass) => {
      return await UserApi.updateUserPass(params)
    },
    {
      onSuccess: ({ code }) => {
        if (code === 200) {
          success?.()
        }
      },
    },
  )

  // 表单提交
  const onFinish = (values: UserApi.ReqUpdateUserPass) => {
    const params = Object.entries(values).reduce((param, item) => {
      const [key, value] = item
      param[key] = md5(value).toUpperCase()
      return param
    }, {} as Record<string, string>)
    mutate(params as UserApi.ReqUpdateUserPass)
  }
  return (
    <Modal
      open={visible}
      title={
        <div>
          <span
            style={{
              marginRight: '6px',
            }}
          >
            {t('$修改密码$')}
          </span>
          <Tooltip
            placement="top"
            title={
              <div>
                {t('$登录密码要求：$')}
                <br />
                {t('$至少8位字符$')}
                <br />
                {t('$包含如下至少两种字符的组合：$')}
                <br />
                {t('$-至少一个小写字母；$')}
                <br />
                {t('$-至少一个大写字母；$')}
                <br />
                {t('$-至少一个数字；$')}
                <br />
                {t('$-至少一个特殊字符：~!@#$%^&*()-_=+\\|[$')}
                {}
                {t("$];:'''<.>/?和空格$")}
                <br />
                {t('$口令不能和帐号一样$')}
              </div>
            }
            color={'#fff'}
          >
            <div
              style={{
                display: 'inline-block',
                cursor: 'pointer',
              }}
            >
              <Icon size={16} name={'wenhao'} color={'#5A5A68'} />
            </div>
          </Tooltip>
          <span
            style={{
              color: 'red',
              marginLeft: '6px',
            }}
          >
            {t('$(首次登录请修改密码)$')}
          </span>
        </div>
      }
      onOk={() => form.submit()}
      confirmLoading={isLoading}
      maskClosable={false}
      closable={false}
      footer={
        <Button className="ant-btn ant-btn-primary" onClick={() => form.submit()}>
          {t('$确定$')}
        </Button>
      }
    >
      <Form
        form={form}
        labelCol={{
          span: 7,
        }}
        wrapperCol={{
          span: 14,
        }}
        onFinish={onFinish}
      >
        <Form.Item
          name="oldPass"
          label={t('$原始密码$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input.Password />
        </Form.Item>
        <Form.Item
          name="newPass"
          label={t('$新密码$')}
          required
          rules={[
            {
              validator: newValidator,
            },
          ]}
        >
          <Input.Password />
        </Form.Item>
        <Form.Item
          name="confirmPass"
          label={t('$确认密码$')}
          required
          rules={[
            {
              validator: confirmValidator,
            },
          ]}
        >
          <Input.Password />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default UpdatePassword
