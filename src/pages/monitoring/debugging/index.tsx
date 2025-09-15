/*
 * @Author: liuyue
 * @Date:  2023-11-08 15:48:05
 * @LastEditors: liuyue
 * @LastEditTime: 2024-07-09 17:48:54
 * @Description: 远程调试
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { Title } from '@components'
import styles from './index.module.less'
import { Select } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { DeviceApi } from '@/api/device'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { debugConf } from './const'
import cx from 'classnames'
import Report from './report'
import { DebuggingApi } from '@/api/monitoring'
import ModelSelect from '@/components/select/model'
import { useTranslation } from 'react-i18next'
const Debugging: React.FC = () => {
  const { t } = useTranslation('monitoring')
  const [isDisable, setIsDisable] = useState(false)
  const onChangeDisable = useCallback((v: boolean | ((prevState: boolean) => boolean)) => {
    setIsDisable(v)
  }, [])
  const [productKey, setProductKey] = useState()
  const [deviceId, setDeviceId] = useState()
  const [deviceName, setDeviceName] = useState()
  const devId = useRef<string>()

  // 获取设备列表
  const { data: deviceList } = useQuery(['deviceList', productKey], async () => {
    if (!productKey) return
    const res: any = await DebuggingApi.getDeviceListByProductKey({
      productKey: productKey,
    })
    return (
      res.data?.map((item: any) => ({
        label: item.deviceName,
        value: item.did,
      })) || []
    )
  })

  // 获取设备状态
  const { data: deviceIsOnline } = useQuery(['deviceIsOnline', deviceId], async () => {
    if (!deviceId) return
    const res: any = await DebuggingApi.getDeviceStatus({
      did: deviceId,
    })
    return !!(res.data?.onlineStatus === 'ONLINE')
  })
  const [activeTabKey, setActiveTabKey] = useState('1')
  const onTabChange = (key: string) => {
    setActiveTabKey(key)
  }
  const [activeBtnKey, setActiveBtnKey] = useState<any>()
  const onBtnChange = (key: string) => {
    setActiveBtnKey(key)
  }
  const btnList = useMemo(() => {
    return debugConf?.filter((item) => item.value === activeTabKey)?.[0]?.children
  }, [activeTabKey])
  useEffect(() => {
    setActiveBtnKey(btnList?.[0]?.value)
  }, [btnList])
  useEffect(() => {
    return () => {
      console.log(devId.current)
      if (!devId.current) return
      DebuggingApi.stopDeviceEmulator({
        did: devId.current,
      })
    }
  }, [])
  return (
    <Main>
      <Title />
      <div className={styles.debugging}>
        <div className={styles.search}>
          <ModelSelect
            width={220}
            style={{
              width: 220,
              marginRight: 16,
            }}
            value={productKey}
            disabled={isDisable}
            onChange={(v) => {
              setProductKey(v)
              setDeviceId(undefined)
              setDeviceName(undefined)
              devId.current = undefined
            }}
          />

          <Select
            options={deviceList}
            placeholder={t('$请选择设备$')}
            style={{
              width: 220,
            }}
            allowClear
            showSearch
            optionFilterProp="label"
            value={deviceId}
            disabled={isDisable}
            onChange={(v) => {
              setDeviceId(v)
              devId.current = v
              setDeviceName(
                deviceList?.filter((item: { value: any }) => item.value === v)?.[0]?.label,
              )
            }}
          />
        </div>
        <div className={styles.tabs}>
          {debugConf.map((item: any) => {
            return (
              <div
                className={cx(styles.tabItem, {
                  [styles.active]: activeTabKey === item.value,
                })}
                key={item.value}
                onClick={() => {
                  onTabChange(item.value)
                }}
              >
                {item.label}
              </div>
            )
          })}
        </div>

        <div className={styles.btns}>
          {btnList?.map((bthItem) => {
            return (
              <div
                className={cx(styles.btnItem, {
                  [styles.active]: activeBtnKey === bthItem.value,
                })}
                key={bthItem.value}
                onClick={() => {
                  onBtnChange(bthItem.value)
                }}
              >
                {bthItem.label}
              </div>
            )
          })}
        </div>
        <Report
          productKey={productKey}
          deviceId={deviceId}
          deviceName={deviceName}
          activeTabKey={activeTabKey}
          activeBtnKey={activeBtnKey}
          confInfo={btnList?.filter((bthItem) => bthItem.value === activeBtnKey)?.[0]}
          deviceIsOnline={deviceIsOnline}
          onChangeDisable={onChangeDisable}
        />
      </div>
    </Main>
  )
}
export default Debugging
