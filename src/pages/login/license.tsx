/*
 * @Author: liuyue
 * @LastEditTime: 2024-12-02 15:47:07
 * @LastEditors: liuyue
 * @LastEditTime: 2024-11-27 15:16:44
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { fileToText } from '@/utils/file'
import { Button, Upload } from 'antd'
import { message } from 'antd'
import { useCallback, useEffect, useState } from 'react'
import { LicenseApi } from '@api'
import dayjs from 'dayjs'
import styles from './license.module.less'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onFinish: () => void
}
const License: React.FC<IP> = ({ visible, onFinish }) => {
  const { t } = useTranslation('login')
  //上传
  const [isUpdataOk, setIsUpdataOk] = useState(false)
  const [fileName, setFileName] = useState('')
  const [importData, setImportData] = useState('')
  const beforeUpload = useCallback((file: any) => {
    console.log(file)
    const isLt500M = file.size < 1 * 1024 * 1024
    if (!isLt500M) {
      message.warning(t('$仅支持最大1M的文件上传$'))
      return false
    }

    //判断是否是json文件
    const name = file.name
    const isLic = name?.split('.')[name?.split('.')?.length - 1] === 'lic'
    if (!isLic) {
      message.warning(t('$请上传lic文件$'))
    }
    return isLic
  }, [])
  const handleCustomRequest = useCallback(async ({ file }) => {
    const content = await fileToText(file)
    setFileName(file.name)
    setImportData(content)
    setIsUpdataOk(true)
  }, [])
  useEffect(() => {
    if (!visible) {
      setFileName('')
      setIsUpdataOk(false)
      setImportData('')
    }
  }, [visible])

  // 导出
  const onExport = useCallback(async () => {
    try {
      const res: any = await LicenseApi.exportLincense()
      if (res.code !== 200) {
        return
      }

      // const jsonObject = JSON.parse(res?.data?.data || '')
      // const jsonString = JSON.stringify(jsonObject, null, 2)
      const blob = new Blob([res?.data?.data || ''], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download =
        'machine_code_' + dayjs()?.endOf('day')?.set('millisecond', 0)?.valueOf() + '.json'
      a.rel = 'noopener'
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error exporting license:', error)
    }
  }, [])

  //导入
  const onSave = useCallback(async () => {
    const res: any = await LicenseApi.importLincense({
      data: importData,
    })
    if (res.code === 200) {
      onFinish()
    }
  }, [importData, onFinish])
  return (
    <div className={styles.license}>
      <div className={styles.title}>{t('$请进行License认证$')}</div>

      <div className={styles.content}>
        <div className={styles.step1}>{t('$导出机器码$')}</div>
        <div className={styles.step2}>{t('$导入License授权文件$')}</div>
      </div>

      <div className={styles.btns}>
        <div className={styles.fileName}>{fileName || '--'}</div>
        <div className={styles.spance}>
          <Button className="ant-btn ant-btn-primary" onClick={onExport}>
            {t('$导出$')}
          </Button>
          <Button className="ant-btn ant-btn-primary">
            <Upload
              className="license-uploader-import"
              beforeUpload={beforeUpload}
              customRequest={handleCustomRequest}
              listType="picture-card"
              showUploadList={false}
            >
              {t('$导入$')}
            </Upload>
          </Button>
        </div>
      </div>
      <Button className="ant-btn ant-btn-primary" disabled={!importData} onClick={onSave}>
        {t('$保存$')}
      </Button>
    </div>
  )
}
export default License
