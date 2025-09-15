/*
 * @Author: linqibin
 * @Date: 2023-05-08 18:33:32
 * @LastEditors: liuyue
 * @LastEditTime: 2024-07-16 15:33:32
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { DeviceApi, TagApi } from '@/api/device'
import ModelSelect from '@/components/select/model'
import SelectWithPage from '@/components/select/selectWithPage'
import useProject from '@/hooks/useProject'
import { Modal } from '@components'
import { useMutation, useQuery } from '@tanstack/react-query'
import type { FormInstance } from 'antd'
import { Form, Input, Select, message } from 'antd'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  detailData?: any
  tagOption?: any[]
}
const AddModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  confirmLoading,
  detailData,
  tagOption,
}) => {
  const { t } = useTranslation('device')
  const { data: projectList } = useProject(['projectList'])
  const [productInfo, setProductInfo] = useState<any>(null)
  const onProductChange = useCallback((_value: any, option: any) => {
    setProductInfo(option)
  }, [])
  const [projectCode, setProjectCode] = useState<number>()
  const onProjectChange = useCallback(
    (v: any) => {
      setProjectCode(v)
      form.resetFields(['parentDid'])
    },
    [form],
  )
  useEffect(() => {
    if (!visible) {
      setProductInfo(null)
      setProjectCode(undefined)
    } else {
      setProjectCode(form.getFieldValue('projectCode'))
    }
  }, [visible, form])
  const [wayList, setWayList] = useState([])
  const [total, setTotal] = useState(0)

  // 获取物模型下拉数据
  const { mutate: fetchOptions } = useMutation(
    ['fetchDeviceOptions'],
    async (param: any) => {
      const res: any = await DeviceApi.gateWayPage({
        ...param,
        queryParam: param?.word,
        word: undefined,
      })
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
        setWayList(
          data?.records?.map((item: any) => ({
            label: item.deviceName + '  (' + item.did + ')',
            value: item.did,
          })) || [],
        )
        setTotal(data?.total || 0)
      },
    },
  )
  const onFormFinish = (value: any) => {
    const projectName = projectList?.find((item) => item.extra === value.projectCode)?.label
    const parentName = wayList?.find((item) => item.value === value.parentDid)?.label
    onFinish?.({
      ...value,
      productName: productInfo?.label || detailData?.productName,
      productKey: productInfo?.value || detailData?.productKey,
      nodeType: productInfo?.nodeType || detailData?.nodeType,
      projectName,
      parentName,
    })
  }
  const onKeyChange = useCallback(
    (e: any) => {
      //截取出英文和数字 下划线和破折号
      const reg = /[a-zA-Z0-9\.\-\_]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      const newValue = value.slice(0, 64)
      form.setFieldsValue({
        deviceNumber: newValue,
      })
    },
    [form],
  )
  const onNameChange = useCallback(
    (e: any) => {
      //截取出中文、英文和数字
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9\.\-\/\#\(\（\)\）]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 30)
      form.setFieldsValue({
        deviceName: newValue,
      })
    },
    [form],
  )
  return (
    <Modal
      open={visible}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={760}
      title={!!detailData ? t('$编辑设备$') : t('$新增设备$')}
      confirmLoading={confirmLoading}
      bodyStyle={{
        padding: '40px 100px',
      }}
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical">
        <Form.Item
          name="deviceName"
          label={t('$设备名称$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input
            placeholder={t('$请输入设备名称(支持中英文和数字及-（）/ . #)$')}
            maxLength={30}
            onBlur={onNameChange}
            showCount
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
            placeholder={t('$请输入设备ID(仅支持英文和数字及- _ . )$')}
            disabled={!!detailData}
            maxLength={64}
            onBlur={onKeyChange}
            showCount
          />
        </Form.Item>
        {!detailData && (
          <Form.Item
            name="productKey"
            label={t('$产品$')}
            rules={[
              {
                required: true,
                message: t('$请选择产品$'),
              },
            ]}
          >
            <ModelSelect onChange={onProductChange} />
          </Form.Item>
        )}

        {!!detailData && (
          <Form.Item
            name="productName"
            label={t('$产品$')}
            rules={[
              {
                required: true,
                message: t('$请选择产品$'),
              },
            ]}
          >
            <Input placeholder={t('$请选择产品$')} maxLength={30} disabled />
          </Form.Item>
        )}

        <Form.Item
          name="projectCode"
          label={t('$项目空间$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Select
            placeholder={t('$请选择项目$')}
            fieldNames={{
              value: 'extra',
            }}
            options={projectList}
            onChange={onProjectChange}
            disabled={!!detailData}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>

        <Form.Item name="parentDid" label={t('$绑定网关$')}>
          <SelectWithPage
            fetchOptions={fetchOptions}
            total={total}
            placeholder={t('$请选择绑定网关$')}
            options={wayList}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
        <Form.Item name="tagIds" label={t('$设备标签$')}>
          <Select
            mode="multiple"
            allowClear
            showSearch
            optionFilterProp="label"
            style={{
              width: '100%',
            }}
            placeholder={t('$请选择设备标签$')}
            options={tagOption}
            onChange={(v) => {
              //最多选择的标签数是10个
              if (v.length > 10) {
                v.splice(v.length - 1, 1)
                message.error(t('$最多选择10个标签$'))
                form.setFieldsValue({
                  deviceTag: v,
                })
                return
              } else {
                form.setFieldsValue({
                  deviceTag: v,
                })
              }
            }}
          />
        </Form.Item>

        <Form.Item name="deviceDesc" label={t('$说明$')}>
          <Input.TextArea placeholder={t('$请输入设备说明$')} rows={3} maxLength={100} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default AddModal
