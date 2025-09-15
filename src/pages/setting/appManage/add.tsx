/*
 * @Author: liuyue
 * @Date: 2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-16 16:46:06
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Modal } from '@components'
import type { FormInstance } from 'antd'
import { Form, Input, Select, TreeSelect } from 'antd'
import { useCallback, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AppManageApi, ProjectByOrgApi } from '@/api/setting'
import { buildOrgTree } from '@/utils/tree'
import useProject from '@/hooks/useProject'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  id?: any
  isView?: boolean
  productList?: any[]
}
const AddModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  confirmLoading,
  id,
  isView,
}) => {
  const { t } = useTranslation('setting')
  const { data: appInfo } = useQuery(['appManagePage', id, visible], async () => {
    if (!visible || !id) {
      return {}
    }
    const res: any = await AppManageApi.getThirdAppDetail({
      id: id,
    })
    return res.data
  })
  useEffect(() => {
    if (!visible) {
      form.resetFields()
    } else {
      if (id) {
        form.setFieldsValue({
          ...appInfo,
          projectIds: appInfo?.projectId?.split(',')?.map((item: any) => Number(item)),
          organizeIds: appInfo?.orgId?.split(',')?.map((item: any) => Number(item)),
        })
      }
    }
  }, [visible, id, form, appInfo])

  //组织
  const { data: treeData } = useQuery(['orgTree'], async () => {
    const res = await ProjectByOrgApi.getOrgTree()
    const { code, data } = res
    if (code === 200 && data) {
      return buildOrgTree(data)
    }
    return []
  })

  //项目
  const { data: projectList } = useProject(['projectList'], true)
  const onFormFinish = (value: any) => {
    console.log(value, 'value')
    onFinish?.({
      ...value,
      id: id || undefined,
    })
  }
  const onValidatorChange = useCallback(
    (e: any, key: string, max?: number) => {
      //截取出中文、英文和数字
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, max || 30)
      form.setFieldsValue({
        [key]: newValue,
      })
    },
    [form],
  )
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      width={700}
      title={isView ? t('$查看$') : !!id ? t('$编辑$') : t('$新增$')}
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
            <Button className="ant-btn ant-btn-primary" onClick={onCancel}>
              {t('$取消$')}
            </Button>
            <Button className="ant-btn ant-btn-primary" onClick={() => form.submit()}>
              {t('$确定$')}
            </Button>
          </div>
        )
      }
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical" disabled={isView}>
        <Form.Item
          name="thirdAppName"
          label={t('$应用名称$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input placeholder={t('$请输入应用名称$')} maxLength={30} showCount />
        </Form.Item>

        <Form.Item
          name="organizeIds"
          label={t('$应用组织权限$')}
          rules={[
            {
              required: false,
            },
          ]}
        >
          <TreeSelect
            allowClear
            style={{
              width: '100%',
            }}
            dropdownStyle={{
              maxHeight: 400,
              overflow: 'auto',
            }}
            placeholder={t('$请选择应用组织权限$')}
            treeDefaultExpandAll
            treeData={treeData}
            multiple
          />
        </Form.Item>

        <Form.Item
          name="projectIds"
          label={t('$应用项目权限$')}
          rules={[
            {
              required: false,
            },
          ]}
        >
          <Select
            placeholder={t('$请选择应用项目权限$')}
            options={projectList}
            mode="multiple"
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>

        <Form.Item
          name="managerName"
          label={t('$应用负责人$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input
            placeholder={t('$请输入应用负责人$')}
            maxLength={10}
            onBlur={(e) => onValidatorChange(e, 'productName', 10)}
            showCount
          />
        </Form.Item>

        <Form.Item
          name="telephone"
          label={t('$负责人联系方式$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input
            placeholder={t('$请输入应用负责人$')}
            maxLength={30}
            type="number"
            showCount
            onBlur={(e) => {
              form.setFieldsValue({
                telephone: e.target.value?.slice(0, 30),
              })
            }}
          />
        </Form.Item>

        <Form.Item name="remark" label={t('$应用说明$')}>
          <Input.TextArea
            placeholder={t('$请输入应用说明$')}
            rows={3}
            maxLength={100}
            onBlur={(e) => onValidatorChange(e, 'productName', 100)}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default AddModal
