/*
 * @Author: liuyue
 * @Date: 2023-05-08 18:33:32
 * @LastEditors: liuyue
 * @LastEditTime: 2024-11-28 10:29:17
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Icon, Modal } from '@components'
import type { FormInstance } from 'antd'
import { Button, Form, Input, Upload, message } from 'antd'
import { useCallback, useEffect, useState } from 'react'
import styles from './index.module.less'
import * as XLSX from 'xlsx'

// 引入解析xlsx文件数据的包
import ReadXlsxFile from 'read-excel-file'
import { DeviceApi } from '@/api/device'
import dayjs from 'dayjs'
import { downloadExcel } from '@/utils/file'
import XlsxToData, { openDownloadDialog, sheet2blob } from '@/utils/updata'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  importFinish?: () => void
}

// 匹配转换的数据字段
const keyProp_CN = {
  产品: {
    prop: 'productName',
    type: String,
  },
  设备Id: {
    prop: 'deviceNumber',
    type: String,
  },
  动参标识符: {
    prop: 'parameterIdentify',
    type: String,
  },
  动参值: {
    prop: 'parameterValue',
    type: String,
  },
}

const keyProp_US = {
  Product: {
    prop: 'productName',
    type: String,
  },
  'device ID': {
    prop: 'deviceNumber',
    type: String,
  },
  'Dynamic Param Identifier': {
    prop: 'parameterIdentify',
    type: String,
  },
  'Dynamic Param Value': {
    prop: 'parameterValue',
    type: String,
  },
}
// 空值数据
const emptyItem = {
  productName: '',
  deviceNumber: '',
  parameterIdentify: '',
  parameterValue: '',
}
const ImportParameter: React.FC<IP> = ({ visible, onCancel, form, importFinish }) => {
  const { t } = useTranslation('device')
  const { i18n } = useTranslation()
  const keyProp = i18n.language === 'zh_CN' ? keyProp_CN : keyProp_US
  //上传
  const [isUpdataOk, setIsUpdataOk] = useState(false)
  const [successQty, setSuccessQty] = useState(0)
  const [failQty, setFailQty] = useState(0)
  const [failList, setFailList] = useState([])
  const beforeUpload = useCallback(
    async (file: any) => {
      //判断是否是xlsx文件
      const name = file.name
      const isXlsx = name?.split('.')[name?.split('.')?.length - 1] === 'xlsx'
      if (!isXlsx) {
        message.warning(t('$请上传xlsx文件$'))
      }

      //判断是否是原本的模板
      const fileXlsx = await ReadXlsxFile(file)
      console.log(fileXlsx, fileXlsx[0].toString(), 'fileXlsx')
      if (fileXlsx[0].toString() !== t('$产品,设备Id,动参标识符,动参值$')) {
        message.warning(t('$请使用模板文件上传。$'))
        return false
      }
      const list: any = await XlsxToData(file, 0, emptyItem, keyProp)
      if (list?.length > 1000) {
        message.warning(t('$一次最多导入1000条动参数据。$'))
        return false
      }
      if (list?.length === 0) {
        message.warning(t('$上传动参不能为空。$'))
        return false
      }
      return isXlsx
    },
    [keyProp, t],
  )
  const handleCustomRequest = useCallback(
    // @ts-ignore
    async ({ file }) => {
      const list: any = await XlsxToData(file, 0, emptyItem, keyProp)
      const importData = list?.map((item: any) => {
        return {
          ...item,
          index: undefined,
        }
      })
      const res: any = await DeviceApi.importDeviceParameter(importData)
      const { code, data } = res
      if (code !== 200) {
        return
      }
      setFailList(data?.failList)
      setSuccessQty(data?.successQty)
      setFailQty(data?.failQty)
      setIsUpdataOk(true)
      importFinish?.()
    },
    [importFinish, keyProp],
  )
  const onFormFinish = () => {
    importFinish?.()
  }
  const downLoadFailList = useCallback(() => {
    const aoa = [[t('$产品$'), t('$设备ID$'), t('$失败原因$')]]
    failList?.forEach((item: any) => {
      return aoa?.push([item?.productName, item?.deviceNumber, item?.failReason])
    })
    const sheet = XLSX.utils.aoa_to_sheet(aoa)
    const date = dayjs().format('YYYY-MM-DD')
    openDownloadDialog(sheet2blob(sheet), `${t('$导入动参失败记录$')}${date}.xlsx`)
  }, [failList, t])

  const downLoadImportTemplate = useCallback(async () => {
    const res: any = await DeviceApi.exportDeviceParameterTemplate()
    if (res) {
      downloadExcel(res)
    }
  }, [])
  useEffect(() => {
    if (!visible) {
      setIsUpdataOk(false)
      setSuccessQty(0)
      setFailQty(0)
      setFailList([])
    }
  }, [visible])
  return (
    <Modal
      open={visible}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={760}
      title={t('$导入动参$')}
      bodyStyle={{
        padding: '40px 100px',
      }}
      footer={
        isUpdataOk ? (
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
      {isUpdataOk && (
        <div className={styles.result}>
          <div className={styles.tip}>
            {successQty !== 0 && failQty !== 0
              ? `${t('$已成功导入$')}${successQty}${t('$个动参$')}，${failQty}${t(
                  '$个动参导入失败$',
                )}`
              : successQty !== 0 && failQty === 0
              ? `${t('$已成功导入$')}${successQty}${t('$个动参$')}。`
              : t('$提示：导入失败$')}
          </div>
          {failQty !== 0 && (
            <div className={styles.excel} onClick={downLoadFailList}>
              {t('$下载导入结果$')}
            </div>
          )}
        </div>
      )}
      {!isUpdataOk && (
        <>
          <Form form={form} onFinish={onFormFinish} layout="vertical">
            <Form.Item
              name="deviceUploader"
              wrapperCol={{
                span: 24,
              }}
              label={t('$请选择导入文件$')}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Upload
                className="device-uploader"
                beforeUpload={beforeUpload}
                customRequest={handleCustomRequest}
                listType="picture-card"
                showUploadList={false}
              >
                <Icon name="add" size={20} />
                {t('$点击上传文件$')}
              </Upload>
            </Form.Item>

            <div id={'result'} />
          </Form>
          <div className={styles.excel} onClick={downLoadImportTemplate}>
            {t('$点此下载导入模板$')}
          </div>
          <Input.TextArea
            readOnly
            className={styles.excelTip}
            value={t(
              '$填写须知：\n<1>不能在本excel表中对表头信息项进行增加、删除、修改；\n<2>红色字段为必填字段，黑色字段为选填字段；  \n<3>批量导入一次最多导入1000条动参数据，超出无法正常导入。$',
            )}
          />
        </>
      )}
    </Modal>
  )
}
export default ImportParameter
