/*
 * @Author: liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2024-01-03 16:44:28
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Icon, Modal } from '@components'
import type { FormInstance } from 'antd'
import { Form, Input, Radio, Select, Spin, Tooltip, Upload, message } from 'antd'
import { useCallback, useEffect, useState } from 'react'
const RadioGroup = Radio.Group
import { pkgTypeOp } from './const'
import { OtaApi } from '@/api/monitoring'
import BMF from 'browser-md5-file'
import './app-info-parser.js'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { DeviceApi } from '@/api/device/index.js'
import { LoadingOutlined } from '@ant-design/icons'
import './add.module.less'
import ModelSelect from '@/components/select/model.js'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  id?: any
}
const AddModal: React.FC<IP> = ({ visible, onCancel, form, onFinish, confirmLoading, id }) => {
  const { t } = useTranslation('monitoring')
  const queryClient = useQueryClient()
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

  //上传
  const [isUpdataOk, setIsUpdataOk] = useState(false)
  const [version, setVersion] = useState<any>()
  const [analysisIsOk, setAnalysisIsOk] = useState(false)
  const [fileName, setFileName] = useState<any>()
  const [pkgSize, setPkgSize] = useState<any>()
  const [pkgUrl, setPkgUrl] = useState<any>()
  const [sign, setSign] = useState<any>()
  const [isLoading, setIsLoading] = useState<any>(false)
  const beforeUpload = useCallback((file: any) => {
    const isLt1000M = file.size < 1000 * 1024 * 1024
    if (!isLt1000M) {
      message.warning(t('$文件大小不能超过1000MB!$'))
      return false
    }
    setPkgSize(file.size)
    //判断是否是json文件
    const name = file.name
    const isOk =
      ['bin', 'dav', 'tar', 'gz', 'zip', 'gzip', 'apk', 'pack'].includes(
        name?.split('.')[name?.split('.')?.length - 1],
      ) ||
      ['tar.gz', 'tar.xz'].includes(
        name?.split('.')[name?.split('.')?.length - 2] +
          '.' +
          name?.split('.')[name?.split('.')?.length - 1],
      )
    if (!isOk) {
      message.warning(t('$请上传bin/dav/tar/gz/zip/gzip/apk/tar.gz/tar.xz/pack文件$'))
    }
    return isOk
  }, [])
  const handleCustomRequest = useCallback(
    async ({ file }) => {
      console.log(file, 'file')
      setIsLoading(true)
      //获取文件上传url
      const res: any = await OtaApi.getUploadUrl({
        fileName: file?.name,
        bucket: 'iot-core',
      })
      setPkgUrl('/iot-core' + res?.data?.split('iot-core')?.[1]?.split('?')?.[0])

      //文件上传
      await fetch(res?.data, {
        method: 'PUT',
        body: file, // file文件
      })

      if (form.getFieldValue('uploader')?.file?.name === file?.name) {
        //解析md5
        const bmf = new BMF()
        const md5 = await new Promise((resolve, reject) => {
          bmf.md5(
            file,
            (err: any, md5s: string) => {
              if (err) {
                reject(err)
              }
              resolve(md5s)
            },
            (progress: number) => {
              // console.log('progress number:', progress)
            },
          )
        })
        setSign(md5)
        setTimeout(() => {
          setIsUpdataOk(true)
          setIsLoading(false)
          setFileName(file?.name)
        }, 1)

        //解析版本号
        setVersion(undefined)
        setAnalysisIsOk(false)
        form.setFieldValue('version', undefined)
        const parser = new AppInfoParser(file)
        console.log(parser, 'parser')
        parser.parse().then((result: any) => {
          console.log(result, 'result')
          if (result && result?.versionName) {
            setVersion(result?.versionName)
            setAnalysisIsOk(true)
            form.setFieldValue('version', result?.versionName)
          } else {
            setVersion(undefined)
            setAnalysisIsOk(false)
            form.setFieldValue('version', undefined)
          }
        })
      }
    },
    [form],
  )
  const onFormFinish = (value: any) => {
    onFinish?.({
      ...value,
      id,
      pkgSize: pkgSize,
      pkgUrl: pkgUrl,
      sign: sign,
      uploader: undefined,
    })
  }
  useEffect(() => {
    if (!visible) {
      form.resetFields()
      setVersion(undefined)
      setAnalysisIsOk(false)
      setFileName(undefined)
      setIsUpdataOk(false)
      setIsLoading(false)
      setSign(undefined)
      setPkgUrl(undefined)
    }
  }, [form, visible])
  useEffect(() => {
    if (visible) {
      form.setFieldsValue({
        signType: 'MD5',
        requireVerify: true,
      })
      queryClient.fetchQuery(['productList'])
    }
  }, [form, queryClient, visible])
  return (
    <Modal
      open={visible}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={700}
      title={!!id ? t('$编辑升级包$') : t('$新增升级包$')}
      confirmLoading={confirmLoading}
      bodyStyle={{
        padding: '40px 100px',
      }}
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical">
        <Form.Item
          name="name"
          label={t('$升级包名称$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input
            placeholder={t('$请输入升级包名称(支持中英文和数字及-（）/ . #)$')}
            maxLength={32}
            onBlur={(e) => onValidatorNameChange(e, 'name')}
            showCount
          />
        </Form.Item>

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
          <ModelSelect disabled={!!id} />
        </Form.Item>
        <Form.Item
          name="pkgType"
          label={t('$升级包类型$')}
          rules={[
            {
              required: true,
              message: t('$请选择升级包类型$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择升级包类型$')}
            options={pkgTypeOp}
            disabled={!!id}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>

        <Form.Item
          name="version"
          label={t('$升级包版本号$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input
            placeholder={t('$请输入升级包版本号$')}
            maxLength={32}
            value={version}
            disabled={!isUpdataOk || analysisIsOk}
            onChange={(e) => {
              setVersion(e?.target?.value)
            }}
          />
        </Form.Item>

        <Form.Item
          name="signType"
          label={t('$签名算法$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input placeholder={t('$请输入签名算法$')} maxLength={32} disabled defaultValue="MD5" />
        </Form.Item>
        {!id && (
          <Form.Item
            name="uploader"
            wrapperCol={{
              span: 24,
            }}
            rules={[
              {
                required: true,
                message: t('$请选择升级包$'),
              },
            ]}
            label={
              <div>
                <span
                  style={{
                    marginRight: '6px',
                  }}
                >
                  {t('$选择升级包$')}
                </span>
                <Tooltip
                  placement="top"
                  title={t(
                    '$文件大小不能超过1,000 MB。文件格式仅支持.bin、.dav、.tar、.gz、.zip、.gzip、.apk、.tar.gz、.tar.xz、.pack$',
                  )}
                  color={'#fff'}
                  overlayInnerStyle={{
                    width: '100%',
                  }}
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
              </div>
            }
          >
            <Upload
              className="ota-uploader"
              beforeUpload={beforeUpload}
              customRequest={handleCustomRequest}
              showUploadList={false}
            >
              <Spin
                size="small"
                spinning={isLoading}
                indicator={
                  <LoadingOutlined
                    style={{
                      fontSize: 24,
                    }}
                    spin
                  />
                }
              />
              <span className={'fileName'}>
                {isLoading ? (
                  t('$上传中$')
                ) : isUpdataOk ? (
                  <span className={'content'}>
                    <Icon size={16} name={'uploader-finish'} color={'#579CF9'} />
                    &nbsp;{fileName}
                  </span>
                ) : (
                  <span className={'content'}>
                    <Icon size={16} name={'upload1'} color={'#579CF9'} />
                    {t('$点击上传$')}
                  </span>
                )}
              </span>
            </Upload>
          </Form.Item>
        )}
        <Form.Item
          name="requireVerify"
          rules={[
            {
              required: true,
            },
          ]}
          label={
            <div>
              <span
                style={{
                  marginRight: '6px',
                }}
              >
                {t('$升级包是否需要平台验证$')}
              </span>
              <Tooltip
                placement="top"
                title={t('$选择否后平台将不再强制验证升级包，即可发起批量升级$')}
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
            </div>
          }
        >
          <RadioGroup name="radiogroup" defaultValue={true} disabled={!!id}>
            <Radio value={true}>{t('$是$')}</Radio>
            <Radio value={false}>{t('$否$')}</Radio>
          </RadioGroup>
        </Form.Item>

        <Form.Item name="pkgDesc" label={t('$升级包描述$')}>
          <Input.TextArea placeholder={t('$请输入升级包描述$')} rows={4} maxLength={100} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default AddModal
