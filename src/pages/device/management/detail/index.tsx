/*
 * @Author: liuyue
 * @Date: 2023-05-15 15:07:45
 * @LastEditors: liuyue
 * @LastEditTime: 2024-10-25 16:24:01
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Drawer, Tabs } from 'antd'
import styles from './index.module.less'
import { Icon, TdWithCopy } from '@components'
import { useCallback, useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { DeviceApi, ModelApi } from '@/api/device'
import { DeviceApi as DevlopApi } from '@/api/devlop'
import Basic from './basic'
import TableMap from './tableMap'
import { useNavigate } from 'react-router-dom'
import Shadow from './shadow'
import { useTranslation } from 'react-i18next'
import { basicInfo, deviceConnectInfo } from './const'
const Detail: React.FC<{
  onCancel: () => void
  visible: boolean
  openSubDevice: boolean
  detailData: any
  fetchDeviceList: () => void
  isModelDevice: any
}> = ({ onCancel, visible, openSubDevice, detailData, fetchDeviceList, isModelDevice }) => {
  const { t } = useTranslation('device')
  //获取产品 属性 服务 事件

  //获取列表
  const handleModelData = useCallback((data: any) => {
    return data.map((item: any) => {
      return {
        label: item?.name,
        value: item?.identifier,
      }
    })
  }, [])
  const { data: modelList } = useQuery(['modelPage', detailData?.productKey], async () => {
    if (!detailData?.productKey) {
      return []
    }
    const res: any = await ModelApi.getModelPage({
      productKey: detailData?.productKey,
    })
    return {
      properties: handleModelData(res.data?.properties) || [],
      events: handleModelData(res.data?.events) || [],
      services: handleModelData(res.data?.services) || [],
    }
  })
  const navigateTo = useNavigate()
  const [did, setDid] = useState<number>()

  //选中tabs
  const [activeKey, setActiveKey] = useState('basics')

  //密钥
  const [secretShow, setSecretShow] = useState(false)
  useEffect(() => {
    if (visible) {
      setDid(detailData?.did)
    } else {
      setSecretShow(false)
    }
  }, [detailData, visible])

  //列表子设备点击查看
  const updataDid = useCallback((v: number) => {
    setDid(v)
    setActiveKey('basics')
  }, [])

  //获取设备基本信息
  const queryClient = useQueryClient()
  const { data: basicData } = useQuery(['baisic', visible, did], async () => {
    if (!did || !visible) {
      return {}
    }
    const res: any = await DeviceApi.getDeviceDetail({
      did: did,
    })
    return res.data
  })
  const { data: deviceConnectData } = useQuery(['deviceConnect', visible, detailData], async () => {
    if (!visible) {
      return {}
    }
    const res: any = await DevlopApi.getConnectInfo(
      {
        deviceNumber: detailData.deviceNumber,
        productKey: detailData.productKey,
        deviceSecret: detailData.deviceSecret,
        timestamp: 'ONE_DEVICE',
      },
      'not-message',
    )
    return res.data
  })
  useEffect(() => {
    //列表操作栏快捷打开子设备列表
    if (openSubDevice) {
      setActiveKey('subdevice')
    }
    //默认基础信息
    if (!visible) {
      setActiveKey('basics')
    }
  }, [openSubDevice, visible])
  const tableDom = useCallback(
    (_type: string) => {
      return (
        <TableMap
          _type={_type}
          did={basicData?.did}
          productKey={detailData?.productKey}
          deviceNumber={basicData?.deviceNumber}
          deviceName={basicData?.deviceName}
          updataDid={updataDid}
          activeKey={activeKey}
          fetchDeviceList={fetchDeviceList}
          modelList={modelList}
        />
      )
    },
    [
      basicData?.did,
      basicData?.deviceNumber,
      basicData?.deviceName,
      detailData?.productKey,
      updataDid,
      activeKey,
      fetchDeviceList,
      modelList,
    ],
  )

  //设备日志
  const onChangeEnableDeviceServerLog = useCallback(
    async (v: any) => {
      const res: any = await DeviceApi.enableDeviceServerLog({
        did: basicData?.did,
        enableServerLog: v,
      })
      if (res.code === 200) {
        queryClient.fetchQuery(['baisic', visible, did])
      }
    },
    [basicData?.did, did, queryClient, visible],
  )
  const renderItems = useCallback(() => {
    let items = [
      {
        key: 'basics',
        label: t('$设备基础信息$'),
        children: (
          <Basic data={basicData} onCheck={onChangeEnableDeviceServerLog} basicInfo={basicInfo} />
        ),
      },
      {
        key: 'original',
        label: t('$设备原始数据$'),
        children: tableDom('original'),
      },
      {
        key: 'shadow',
        label: t('$设备影子$'),
        children: (
          <Shadow
            did={basicData?.did}
            deviceNumber={basicData?.deviceNumber}
            productKey={basicData?.productKey}
          />
        ),
      },
      {
        key: 'attribute',
        label: t('$设备属性数据$'),
        children: tableDom('attribute'),
      },
      {
        key: 'serve',
        label: t('$设备服务$'),
        children: tableDom('serve'),
      },
      {
        key: 'event',
        label: t('$设备事件$'),
        children: tableDom('event'),
      },
      {
        key: 'alarm',
        label: t('$设备告警$'),
        children: tableDom('alarm'),
      },
      {
        key: 'dynamicParameter',
        label: t('$动参配置$'),
        children: tableDom('dynamicParameter'),
      },
      {
        key: 'deviceConnect',
        label: t('$设备连接信息$'),
        children: <Basic data={deviceConnectData} basicInfo={deviceConnectInfo} />,
      },
    ]
    if (basicData?.enableServerLog) {
      items = [
        ...items,
        {
          key: 'log',
          label: t('$设备日志$'),
          children: tableDom('log'),
        },
      ]
    }
    if (basicData?.nodeType === 'GATEWAY') {
      return [
        ...items,
        {
          key: 'subdevice',
          label: t('$子设备列表$'),
          children: tableDom('subdevice'),
        },
      ]
    } else {
      return [...items]
    }
  }, [basicData, deviceConnectData, onChangeEnableDeviceServerLog, t, tableDom])
  return (
    <Drawer
      placement={'right'}
      width={'100%'}
      onClose={onCancel}
      open={visible}
      style={{
        padding: 40,
      }}
      title={
        <div
          onClick={() => {
            if (isModelDevice === 'true') {
              navigateTo(
                `/device/model?productKey=${basicData?.productKey}&did=${basicData?.did}&isModelDevice=true`,
              )
            } else {
              onCancel()
            }
          }}
          style={{
            cursor: 'pointer',
          }}
        >
          <Icon name="back" size={20} /> &nbsp;{basicData?.deviceName}
        </div>
      }
    >
      <div className={styles.top}>
        <div className={styles.content}>
          <div className={styles.name}>{basicData?.deviceName || '--'}</div>
          <div className={styles.info}>
            <div className={styles.item}>
              <div className={styles.label}>{t('$设备ID：$')}</div>
              <div className={styles.value}>
                <TdWithCopy padding={0}>{basicData?.deviceNumber || '--'}</TdWithCopy>
              </div>
            </div>
            <div className={styles.item}>
              <div className={styles.label}>{t('$设备秘钥：$')}</div>
              <div className={styles.value}>
                <TdWithCopy padding={0}>
                  {secretShow
                    ? basicData?.deviceSecret || '--'
                    : //把秘钥的值替换成*号
                      basicData?.deviceSecret?.replace(/./g, '*') || '--'}
                </TdWithCopy>
              </div>
              {!secretShow && (
                <Icon
                  name="showEye"
                  size={13}
                  color="#579cf9"
                  onClick={() => setSecretShow(true)}
                />
              )}
              {secretShow && (
                <Icon
                  name="hideEye"
                  size={14}
                  color="#579cf9"
                  onClick={() => setSecretShow(false)}
                />
              )}
            </div>
            <div className={styles.item}>
              <div className={styles.label}>{t('$产品：$')}</div>
              <div className={styles.value}>
                <TdWithCopy padding={0}>{basicData?.productName || '--'}</TdWithCopy>
              </div>
            </div>
          </div>
        </div>
        <Button
          type="primary"
          className={styles.btn}
          onClick={() => {
            //跳转到产品页面 并携带参数productKey
            navigateTo(
              `/device/model?productKey=${basicData?.productKey}&did=${basicData?.did}&isModelDevice=false`,
            )
          }}
        >
          {t('$查看产品$')}
        </Button>
      </div>
      <div className={styles.tabs}>
        <Tabs items={renderItems()} activeKey={activeKey} onChange={(v) => setActiveKey(v)} />
      </div>
    </Drawer>
  )
}
export default Detail
