/*
 * @Author: liuyue
 * @Date: 2024-09-20 17:05:47
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-24 09:43:21
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Input, message, Upload } from 'antd'
import { Button, Icon, Title } from '@components'
import { useMutation, useQuery } from '@tanstack/react-query'
import styles from './index.module.less'
import { useTranslation } from 'react-i18next'
import { useSystemStore } from '@store/system'
import { useCallback, useEffect, useState } from 'react'
import { InterfaceApi } from '@/api/setting'
import { fileToBase64 } from '@/utils/file'
const Interface: React.FC = () => {
  const { t } = useTranslation('setting')
  const [systemInfo, setSystemInfo, getSystemInfo] = useSystemStore((state) => [
    state.systemInfo,
    state.setSystemInfo,
    state.getSystemInfo,
  ])
  const [name, setName] = useState<any>()
  const [logo, setLogo] = useState<any>()
  const [fileList, setFileList] = useState<any[]>([])
  useQuery(['systemInfo'], async () => {
    return await getSystemInfo()
  })
  useEffect(() => {
    if (systemInfo?.systemLogo) {
      const initialFileList = [
        {
          uid: '-1',
          name: 'logo_base64_image.png',
          status: 'done',
          url: systemInfo?.systemLogo,
        },
      ]

      // 初始化fileList
      if (fileList.length === 0) {
        setFileList(initialFileList)
      }
      setLogo(systemInfo?.systemLogo || '')
    }
    setName(systemInfo?.systemName || '')
  }, [fileList.length, systemInfo])
  const handleChange = async ({ fileList }) => {
    // 只保留最近上传的一个文件
    const latestFileList = fileList.slice(-1)
    setFileList(latestFileList)
    if (latestFileList.length > 0) {
      const latestFile = latestFileList[0].originFileObj
      try {
        const base64 = await fileToBase64(latestFile)
        setLogo(base64)
        console.log('Base64:', base64)
      } catch (error) {
        console.error('Error converting file to Base64:', error)
      }
    } else {
      setLogo(null)
    }
  }
  const { mutate: onUpdateSystemInfoFinish } = useMutation(
    ['updateSystemInfo'],
    async (params: InterfaceApi.ReqSystemConfiguration) => {
      const res = await InterfaceApi.updateSystemConfiguration(params)
      return {
        ...res,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        setSystemInfo({
          systemLogo: logo,
          systemName: name,
        })
      },
    },
  )
  const onUpdateSystemInfo = useCallback(() => {
    if (!logo) {
      message.error(t('$系统logo不能为空！$'))
      return
    }
    if (!name) {
      message.error(t('$系统名称不能为空！$'))
      return
    }
    onUpdateSystemInfoFinish({
      systemLogo: logo,
      systemName: name,
    })
  }, [logo, name, onUpdateSystemInfoFinish, t])
  return (
    // <Main>
    <div className={styles.interface}>
      <Title />
      <div className={styles.content}>
        <div className={styles.info}>
          <div className={styles.logo}>
            <Upload
              listType="picture-circle"
              fileList={fileList}
              onChange={handleChange}
              onRemove={() => false}
              onPreview={() => false}
              // eslint-disable-next-line no-empty-function
              customRequest={() => {}} // 阻止默认的上传行为
            >
              {fileList?.length === 0 && <Icon name="add" size={20} />}
              {fileList?.length !== 0 && (
                <img
                  src={logo}
                  style={{
                    maxWidth: '100%',
                    height: 'auto',
                    display: 'block',
                    margin: '0 auto',
                  }}
                  alt="Base64 Image"
                />
              )}
            </Upload>

            <div className={styles.label}>{t('$系统logo$')}</div>
          </div>

          <div className={styles.title}>
            <Input
              placeholder={t('$系统名称$')}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <Button type="primary" onClick={() => onUpdateSystemInfo()}>
              {t('$保存$')}
            </Button>
          </div>
        </div>
      </div>
    </div>
    // </Main>
  )
}

export default Interface
