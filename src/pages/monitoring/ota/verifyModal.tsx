/*
 * @Author: liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-21 11:54:32
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { OtaApi } from '@/api/monitoring'
import { Modal } from '@components'
import { useDevice } from '@hooks'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { FormInstance } from 'antd'
import { Form, InputNumber, Select } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  id?: any
  productKey: any
  newVersion?: string
}
const VerifyModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  confirmLoading,
  id,
  productKey,
  newVersion,
}) => {
  const { t } = useTranslation('monitoring')
  const queryClient = useQueryClient()
  const [version, setVersion] = useState()
  const onFormFinish = (value: any) => {
    onFinish?.({
      ...value,
      pkgId: id,
    })
  }
  const params = useMemo(() => {
    return {
      productKey,
      pageSize: 1000,
      pageNum: 1,
      orders: 'create_time.desc',
    }
  }, [productKey])

  // 获取版本号列表
  const { data: versionOp } = useQuery(['versionOp', params], async () => {
    const res: any = await OtaApi.getOtaPackagePage(params)
    return res.data?.records
      ?.map((item: { version: any }) => {
        return {
          label: item.version,
          value: item.version,
        }
      })
      ?.filter((item: { value: string | undefined }) => item.value !== newVersion)
  })

  // 根据产品获取设备
  const { mutate, deviceList } = useDevice(['deviceList'])
  useEffect(() => {
    if (visible) {
      queryClient.fetchQuery(['versionOp', params])
      mutate({
        productKey: productKey,
      })
      form.setFieldValue('timeout', 60)
    }
  }, [form, mutate, params, productKey, queryClient, visible])
  const deviceOp = useMemo(() => {
    if (version) {
      return deviceList?.filter?.((item) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        item.version === version
      })
    } else {
      return deviceList
    }
  }, [deviceList, version])
  return (
    <Modal
      open={visible}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={700}
      title={t('$验证升级包$')}
      confirmLoading={confirmLoading}
      bodyStyle={{
        padding: '40px 100px',
      }}
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical">
        <Form.Item
          name="version"
          label={t('$待升级版本号$')}
          rules={[
            {
              required: false,
              message: t('$请选择待升级版本号$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择版本号$')}
            options={versionOp}
            allowClear
            showSearch
            optionFilterProp="label"
            value={version}
            onChange={(value) => {
              setVersion(value)
              form.setFieldValue('did', undefined)
            }}
          />
        </Form.Item>
        <Form.Item
          name="did"
          label={t('$待验证设备$')}
          rules={[
            {
              required: true,
              message: t('$请选择待验证设备$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择设备$')}
            options={deviceOp}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>

        <Form.Item
          name="timeout"
          label={t('$设备升级超时时间$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <InputNumber
            placeholder={t('$请输入设备升级超时时间（10~1000）$')}
            maxLength={4}
            min={10}
            max={1000}
            defaultValue={60}
            addonAfter={'min'}
            style={{
              width: '100%',
            }}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default VerifyModal
