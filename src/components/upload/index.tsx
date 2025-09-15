/*
 * @Author: linqibin
 * @Date: 2023-05-09 09:09:10
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-08 17:25:19
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { message, Upload } from 'antd'
import { useEffect, useState } from 'react'
import { Icon } from '@components'
import host from '@/api/host'
import { CommonApi } from '@api'
import { getAuthorization, getUUID } from '@/utils/tools'
import { fileToBase64 } from '@/utils/file'
import cx from 'classnames'
import { LoadingOutlined, PlusOutlined } from '@ant-design/icons'
import type { UploadChangeParam } from 'antd/lib/upload'
import type { RcFile, UploadFile } from 'antd/lib/upload/interface'
import type { UploadListType } from 'antd/es/upload/interface'
import styles from './index.module.less'
import { useTranslation } from 'react-i18next'
import { useCodeMapStore } from '@store/codeMap'
interface IP {
  value?: string
  onChange?: (v?: string) => void
  mintype?: string[]
  listType?: UploadListType
  showUploadList?: boolean
  imagePath?: string
  className?: string
  width?: string
  height?: string
  tip?: string
}
const Uploader: React.FC<IP> = ({
  value,
  onChange,
  listType,
  mintype = ['image/jpeg', 'image/jpg', 'image/png', 'image/x-icon', 'image/vnd.microsoft.icon'],
  showUploadList = false,
  imagePath,
  className,
  width = '100%',
  height,
  tip,
}) => {
  const { t } = useTranslation('components')

  const { i18n } = useTranslation()
  const language = i18n.language === 'zh_CN' ? 'zh' : 'en'

  const codeMap = useCodeMapStore.getState().codeMap

  const [fileList, setFileList] = useState<UploadFile<any>[]>([])
  const [loading, setLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState<string>()
  useEffect(() => {
    if (!showUploadList) {
      return
    }
    if (!value) {
      setFileList([])
    } else {
      setFileList((pre) => {
        if (!pre.length) {
          return [
            {
              name: value,
              uid: getUUID(),
              status: 'done',
            },
          ]
        }
        return pre
      })
    }
  }, [showUploadList, value])
  useEffect(() => {
    // console.log(imagePath, value)
    if (showUploadList) {
      return
    }
    if (!value) {
      setImageUrl('')
    } else if (imagePath) {
      setImageUrl(imagePath + value)
    }
  }, [imagePath, showUploadList, value])
  const handleChange = async (info: UploadChangeParam<UploadFile<any>>) => {
    const { status, response, originFileObj } = info.file
    console.log(response, '---------')
    setFileList(info.fileList)
    if (status === 'uploading') {
      setLoading(true)
      return
    }
    if (status === 'done') {
      setLoading(false)
      if (response.code === 200) {
        const base64 = await fileToBase64(originFileObj as File)
        setImageUrl(base64 as string)
        onChange?.(response.data)
        message.success(
          codeMap?.[response.code]?.[language]?.replace('%s', response.ext || '') ||
            response.message,
        )
      } else {
        message.info(
          codeMap?.[response.code]?.[language]?.replace('%s', response.ext || '') ||
            response.message,
        )
        setFileList((pre) =>
          pre.map((item) => ({
            ...item,
            status: 'error',
          })),
        )
      }
    }
  }
  const onRemove = () => {
    onChange?.(undefined)
  }
  const beforeUpload = (file: RcFile) => {
    console.log(file)
    const isLt1M = file.size < 1 * 1024 * 1024
    if (!isLt1M) {
      message.warning(t('$仅支持最大1M的文件上传$'))
      return false
    }
    return true
  }
  return (
    <Upload
      maxCount={1}
      className={className}
      action={host.env + CommonApi.uploadUrl}
      name="file"
      headers={{
        Authorization: getAuthorization()?.auth ?? '',
      }}
      onChange={handleChange}
      beforeUpload={beforeUpload}
      onRemove={onRemove}
      showUploadList={showUploadList}
      fileList={fileList}
      accept={mintype.join(',')}
      listType={listType}
    >
      {showUploadList ? (
        <Icon name="add" size={20} />
      ) : imageUrl ? (
        <img
          src={imageUrl}
          alt="avatar"
          style={{
            width,
            height,
          }}
        />
      ) : (
        <div
          className={cx({
            [styles['uploader-wrapper']]: !listType,
          })}
          style={{
            width,
            height,
          }}
        >
          {loading ? (
            <LoadingOutlined />
          ) : (
            <span>
              <Icon name="add" size={20} />
              &nbsp;{tip}
            </span>
          )}
        </div>
      )}
    </Upload>
  )
}
export default Uploader
