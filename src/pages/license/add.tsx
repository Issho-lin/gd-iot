/*
 * @Author: liuyue
 * @Date: 2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-02 15:35:22
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { fileToText } from '@/utils/file'
import { Icon, Modal } from '@components'
import type { FormInstance } from 'antd'
import { Button, DatePicker, Upload } from 'antd'
import { Form, Input, message } from 'antd'
import { useCallback, useEffect, useState } from 'react'
import './add.module.less'
import dayjs from 'dayjs'
import type { RangePickerProps } from 'antd/es/date-picker'
import { LicenseApi } from '@api'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  onExport: (v: any) => void
}
const AddModal: React.FC<IP> = ({ visible, onCancel, form, onFinish, onExport }) => {
  const { t } = useTranslation('license')
  //上传
  const [isUpdataOk, setIsUpdataOk] = useState(false)
  const [fileName, setFileName] = useState('')
  const [isAddOk, setIsAddOk] = useState(false)
  const [addId, setAddId] = useState()
  const beforeUpload = useCallback((file: any) => {
    console.log(file)
    const isLt500M = file.size < 1 * 1024 * 1024
    if (!isLt500M) {
      message.warning(t('$仅支持最大1M的文件上传$'))
      return false
    }

    //判断是否是json文件
    const name = file.name
    const isJson = name?.split('.')[name?.split('.')?.length - 1] === 'json'
    if (!isJson) {
      message.warning(t('$请上传json文件$'))
    }
    return isJson
  }, [])
  const handleCustomRequest = useCallback(
    async ({ file }) => {
      const content = await fileToText(file)
      setFileName(file.name)
      form.setFieldsValue({
        hardwareInfo: content?.toString(),
      })
      setIsUpdataOk(true)
    },
    [form],
  )
  const disabledDate: RangePickerProps['disabledDate'] = (current) => {
    return current && current < dayjs().endOf('day')
  }
  const onFormFinish = useCallback(async (values: any) => {
    const res: any = await LicenseApi.addLicenseCenter({
      ...values,
      expireDate: values.expireDate?.endOf('day')?.set('millisecond', 0)?.valueOf(),
    })
    if (res.code !== 200) {
      return
    }
    setIsAddOk(true)
    setAddId(res.data)
  }, [])
  useEffect(() => {
    if (!visible) {
      form.resetFields()
      setFileName('')
      setIsUpdataOk(false)
      setIsAddOk(false)
      setAddId(undefined)
    }
  }, [visible, form])
  return (
    <Modal
      open={visible}
      onCancel={isAddOk ? onFinish : onCancel}
      onOk={() => form.submit()}
      width={700}
      title={t('$新增授权$')}
      bodyStyle={{
        padding: '40px 100px',
      }}
      footer={
        isAddOk ? (
          <div>
            <Button className="ant-btn" onClick={onFinish}>
              {t('$取消$')}
            </Button>
            <Button
              className="ant-btn ant-btn-primary"
              onClick={() =>
                onExport({
                  id: addId,
                })
              }
            >
              {t('$导出$')}
            </Button>
          </div>
        ) : (
          <div>
            <Button className="ant-btn" onClick={onCancel}>
              {t('$取消$')}
            </Button>
            <Button className="ant-btn ant-btn-primary" onClick={() => form.submit()}>
              {t('$保存$')}
            </Button>
          </div>
        )
      }
    >
      {isAddOk ? (
        <div>{t('$新增成功！是否下载License文件？$')}</div>
      ) : (
        <Form form={form} onFinish={onFormFinish} layout="vertical">
          <Form.Item
            name="hardwareInfo"
            wrapperCol={{
              span: 24,
            }}
            label={t('$机器码文件$')}
            rules={[
              {
                required: true,
                message: t('$请上传机器码文件$'),
              },
            ]}
          >
            <Upload
              className="model-uploader"
              beforeUpload={beforeUpload}
              customRequest={handleCustomRequest}
              listType="picture-card"
              showUploadList={false}
            >
              <Icon name={isUpdataOk ? 'uploader-finish' : 'upload1'} size={20} />
              &nbsp;{isUpdataOk ? fileName : t('$点击上传文件$')}
            </Upload>
          </Form.Item>

          <Form.Item
            name="projectCode"
            label={t('$项目编号$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input placeholder={t('$请输入项目编号$')} maxLength={32} showCount />
          </Form.Item>

          <Form.Item
            name="projectName"
            label={t('$项目名称$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input placeholder={t('$请输入项目名称$')} maxLength={32} showCount />
          </Form.Item>

          <Form.Item
            name="expireDate"
            label={t('$有效截止日期$')}
            rules={[
              {
                required: true,
                message: t('$请选择有效截止日期$'),
              },
            ]}
          >
            <DatePicker
              style={{
                width: '100%',
              }}
              clearIcon={false}
              disabledDate={disabledDate}
            />
          </Form.Item>
        </Form>
      )}
    </Modal>
  )
}
export default AddModal
