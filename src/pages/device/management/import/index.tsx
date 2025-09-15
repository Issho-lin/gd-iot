/*
 * @Author: liuyue
 * @Date: 2023-05-08 18:33:32
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-20 18:21:29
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
  importFinish?: any
}

// 匹配转换的数据字段
const keyProp_CN = {
  设备ID: {
    prop: 'deviceNumber',
    type: String,
  },
  设备名称: {
    prop: 'deviceName',
    type: String,
  },
  项目空间: {
    prop: 'projectName',
    type: String,
  },
  产品: {
    prop: 'productName',
    type: String,
  },
  绑定网关: {
    prop: 'gatewayDid',
    type: String,
  },
  标签: {
    prop: 'tagName',
    type: String,
  },
  说明: {
    prop: 'deviceDesc',
    type: String,
  },
}

const keyProp_US = {
  'Device ID': {
    prop: 'deviceNumber',
    type: String,
  },
  'Device Name': {
    prop: 'deviceName',
    type: String,
  },
  'Project Space': {
    prop: 'projectName',
    type: String,
  },
  'Product Name': {
    prop: 'productName',
    type: String,
  },
  'Binding Gateway': {
    prop: 'gatewayDid',
    type: String,
  },
  Tags: {
    prop: 'tagName',
    type: String,
  },
  Description: {
    prop: 'deviceDesc',
    type: String,
  },
}
// 空值数据
const emptyItem = {
  deviceNumber: '',
  deviceName: '',
  projectName: '',
  productName: '',
  gatewayDid: '',
  tagName: '',
  deviceDesc: '',
}
const Import: React.FC<IP> = ({ visible, onCancel, form, importFinish }) => {
  const { t } = useTranslation('device')
  const { i18n } = useTranslation()
  const keyProp = i18n.language === 'zh_CN' ? keyProp_CN : keyProp_US

  //上传
  const [isUpdataOk, setIsUpdataOk] = useState(false)
  const [successQty, setSuccessQty] = useState(0)
  const [failQty, setFailQty] = useState(0)
  const [failList, setFailList] = useState([])
  const [lastColumns, setLastColumns] = useState<string[]>([])
  const beforeUpload = useCallback(
    async (file: any) => {
      const isLt500M = file.size < 500 * 1024 * 1024
      if (!isLt500M) {
        message.warning(t('$仅支持最大500M的文件上传$'))
        return false
      }
      //判断是否是xlsx文件
      const name = file.name
      const isXlsx = name?.split('.')[name?.split('.')?.length - 1] === 'xlsx'
      if (!isXlsx) {
        message.warning(t('$请上传xlsx文件$'))
        return false
      }

      //判断是否是原本的模板
      const fileXlsx = await ReadXlsxFile(file)
      console.log(
        fileXlsx,
        fileXlsx[0].toString(),
        'fileXlsx',
        t('$设备ID,设备名称,项目空间,产品,绑定网关,标签,说明$'),
      )
      let orginal = fileXlsx[0].toString()
      if (orginal.endsWith(',')) {
        orginal = orginal.substring(0, orginal.length - 1)
      }
      if (orginal !== t('$设备ID,设备名称,项目空间,产品,绑定网关,标签,说明$')) {
        message.warning(t('$请使用模板文件上传。$'))
        return false
      }
      if (fileXlsx[0].length === 8) {
        // @ts-ignore
        setLastColumns(fileXlsx.filter((_, idx) => idx > 0).map((item: string[]) => item[7]))
      }
      const list: any = await XlsxToData(file, 0, emptyItem, keyProp)
      if (list?.length > 1000) {
        message.warning(t('$一次最多导入1000条设备数据。$'))
        return false
      }
      if (list?.length === 0) {
        message.warning(t('$上传设备不能为空。$'))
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
      console.log(list, 'list')
      const importData = list?.map((item: any, idx: number) => {
        return {
          ...item,
          index: undefined,
          did: lastColumns[idx] ?? '',
        }
      })
      const res: any = await DeviceApi.importDevices(importData)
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
    [importFinish, keyProp, lastColumns],
  )
  const onFormFinish = () => {
    importFinish?.()
  }
  const downLoadFailList = useCallback(() => {
    const aoa = [[t('$设备ID$'), t('$设备名称$'), t('$产品$'), t('$失败原因$')]]
    failList?.forEach((item: any) => {
      return aoa?.push([item?.deviceNumber, item?.deviceName, item?.productName, item?.failReason])
    })
    const sheet = XLSX.utils.aoa_to_sheet(aoa)
    const date = dayjs().format('YYYY-MM-DD')
    openDownloadDialog(sheet2blob(sheet), `${t('$导入设备失败记录$')}${date}.xlsx`)
  }, [failList, t])

  const downLoadImportTemplate = useCallback(async () => {
    const res: any = await DeviceApi.exportDeviceTemplate()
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
      title={t('$导入设备$')}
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
              ? `${t('$已成功导入$')}${successQty}${t('$个设备$')}，${failQty}${t(
                  '$个设备导入失败$',
                )}`
              : successQty !== 0 && failQty === 0
              ? `${t('$已成功导入$')}${successQty}${t('$个设备$')}`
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
              '$填写须知：\n <1>不能在本excel表中对表头信息项进行增加、删除、修改；\n <2>红色字段为必填字段，黑色字段为选填字段；\n <3>设备ID，必填。最多64位数字+英文字符，平台内唯一，不可重复。\n <4>设备名称：必填。最多32位字符，支持中英文及数字。\n <5>项目空间：必填。系统定义的项目空间已根据您的选择填入在本excel中。项目空间sheet表单导出的是使用中的项目名称。\n <6>产品名称：必填。须与系统定义的产品名称相一致。系统定义的产品名称已根据您的选择填入在本excel中。产品名称sheet表单导出的是已发布的产品名称。\n <7>绑定网关：非必填。输入格式为：设备系统ID（aaaaa1111111），系统Id是IoT平台生成的，非设备Id。\n <8>标签。非必填，系统定义的标签名称已根据您的选择填入在本excel中。\n <9>说明：选填。最多100个字符，支持中英文及数字。\n <10>批量导入一次最多导入1000条设备数据，超出无法正常导入。$',
            )}
          />
        </>
      )}
    </Modal>
  )
}
export default Import
