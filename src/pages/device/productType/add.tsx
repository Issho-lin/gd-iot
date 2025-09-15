/*
 * @Author: linqibin
 * @Date: 2023-05-11 15:11:01
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-11 17:22:18
 * @Description: 项目新增编辑
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useEffect, useCallback } from 'react'
import { Modal } from '@components'
import type { FormInstance } from 'antd'
import { Form, Input, Select } from 'antd'
import { withAMap } from '@/hoc'
import { productType } from '@/api/device'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  productTypeId?: number
  onSubmit?: (value: any) => void
  confirmLoading: boolean
}
const AddModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  productTypeId,
  onSubmit,
  confirmLoading,
}) => {
  const { t } = useTranslation('device')
  const queryClient = useQueryClient()
  //  关闭弹窗重置表单
  useEffect(() => {
    if (!visible) {
      form.resetFields()
    }
  }, [form, visible])

  // 表单提交
  const onFinish = (value: any) => {
    onSubmit?.({
      ...value,
      productTypeId,
    })
  }
  const onValidatorNameChange = useCallback(
    (e: any, key: string) => {
      //截取出支持中英文和数字及-（）/ . #
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9\.\-\/\#\(\（\)\）]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 30)
      form.setFieldsValue({
        [key]: newValue,
      })
    },
    [form],
  )
  const onValidatorCodeChange = useCallback(
    (e: any, key: string) => {
      //截取出支持中英文和数字
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 30)
      form.setFieldsValue({
        [key]: newValue,
      })
    },
    [form],
  )

  // 获取列表
  const { data: sceneOp } = useQuery(['sceneOp'], async () => {
    const res: any = await productType.getSceneTypeList()
    return res.data
      ?.map((item: any) => {
        return {
          value: item.id,
          label: item.sceneTypeName,
        }
      })
      .filter((i: { value: number }) => i.value !== 122147421139972)
  })
  useEffect(() => {
    if (visible) {
      queryClient.fetchQuery(['sceneOp'])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible])
  return (
    <>
      <Modal
        open={visible}
        onCancel={onCancel}
        onOk={() => form.submit()}
        width={766}
        title={productTypeId ? t('$编辑产品分类$') : t('$新增产品分类$')}
        confirmLoading={confirmLoading}
        forceRender
      >
        <Form
          form={form}
          labelCol={{
            span: 6,
          }}
          wrapperCol={{
            span: 16,
          }}
          onFinish={onFinish}
        >
          <Form.Item
            name="sceneTypeId"
            label={t('$所属场景类型$')}
            rules={[
              {
                required: true,
                message: t('$请选择所属场景类型$'),
              },
            ]}
          >
            <Select
              placeholder={t('$请选择所属场景类型$')}
              options={sceneOp}
              allowClear
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>
          <Form.Item
            name="productTypeName"
            label={t('$产品分类名称$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入产品分类名称(支持中英文和数字及-（）/ . #)$')}
              maxLength={32}
              onBlur={(e) => onValidatorNameChange(e, 'productTypeName')}
              showCount
            />
          </Form.Item>
          <Form.Item
            name="productTypeCode"
            label={t('$产品分类编码$')}
            rules={[
              {
                required: false,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入产品分类编码(支持中英文和数字)$')}
              maxLength={32}
              onBlur={(e) => onValidatorCodeChange(e, 'productTypeCode')}
              showCount
              disabled={!!productTypeId}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
export default withAMap(AddModal)
