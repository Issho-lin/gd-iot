/*
 * @Author: linqibin
 * @Date: 2023-05-08 18:33:32
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-11 14:30:55
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { RegExps } from '@/utils/regexp'
import { Modal, Upload, Button } from '@components'
import type { FormInstance } from 'antd'
import { Form, Input, Select, Row, Col } from 'antd'
import { AccountApi } from '@/api/setting'
import { useMutation } from '@tanstack/react-query'
import styles from './add.module.less'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  rolesOpt?: Options[]
  confirmLoading?: boolean
  imagePath?: string
  userId?: number
}
const AddModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  rolesOpt,
  confirmLoading,
  imagePath,
  userId,
}) => {
  const { t } = useTranslation('setting')
  // 重置密码
  const { mutate, isLoading } = useMutation(
    ['resetAccountPwd'],
    async (param: { userId: number }) => {
      return await AccountApi.resetAccountPassword(param)
    },
  )
  useEffect(() => {
    if (!visible) {
      form.resetFields()
    }
  }, [form, visible])
  return (
    <Modal
      open={visible}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={880}
      title={t('$账号信息$')}
      confirmLoading={confirmLoading}
    >
      <Form
        form={form}
        labelCol={{
          span: 5,
        }}
        wrapperCol={{
          span: 16,
        }}
        onFinish={onFinish}
      >
        <Row>
          <Col span={16}>
            <Form.Item
              name="loginName"
              label={t('$账号$')}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input placeholder={t('$请输入账号$')} />
            </Form.Item>
            <Form.Item
              name="realName"
              label={t('$姓名$')}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input placeholder={t('$请输入姓名$')} />
            </Form.Item>
            <Form.Item
              name="mobile"
              label={t('$手机号$')}
              rules={[
                {
                  required: true,
                },
                {
                  pattern: RegExps.mobile,
                  message: t('$手机号码错误$'),
                },
              ]}
            >
              <Input placeholder={t('$请输入手机号$')} />
            </Form.Item>
            <Form.Item
              name="roleIds"
              label={t('$角色名称$')}
              rules={[
                {
                  required: true,
                  message: t('$请选择角色名称$'),
                },
              ]}
            >
              <Select
                placeholder={t('$请选择角色名称$')}
                mode="multiple"
                options={rolesOpt}
                allowClear
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
            <Form.Item name="email" label={t('$邮箱$')}>
              <Input placeholder={t('$请输入邮箱$')} />
            </Form.Item>
            <Form.Item name="remark" label={t('$备注$')}>
              <Input.TextArea placeholder={t('$请填写备注$')} rows={4} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="headPhoto"
              wrapperCol={{
                span: 24,
              }}
            >
              <Upload className="account-headphoto-uploader" imagePath={imagePath} />
            </Form.Item>
            {!!userId && (
              <Form.Item
                wrapperCol={{
                  span: 24,
                }}
              >
                <Button
                  loading={isLoading}
                  type="primary"
                  onClick={() =>
                    mutate({
                      userId,
                    })
                  }
                >
                  {t('$重置密码$')}
                </Button>
                <span className={styles.tip}>{t('$重置为手机号后六位$')}</span>
              </Form.Item>
            )}
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}
export default AddModal
