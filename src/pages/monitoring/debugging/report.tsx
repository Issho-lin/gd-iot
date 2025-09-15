/*
 * @Author: liuyue
 * @Date:  2023-11-08 15:48:05
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-21 15:22:30
 * @Description: 远程调试
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Table } from '@components'
import styles from './index.module.less'
import { Button, Col, Form, Input, Modal, Row, Select, Tabs, message } from 'antd'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DeviceApi, ModelApi } from '@/api/device'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useColumn } from './const'
import cx from 'classnames'
import Property from './property'
import { DebuggingApi } from '@/api/monitoring'
import dayjs from 'dayjs'
import { useNavigate } from 'react-router-dom'
import { handleCopyValue } from '@/utils/copy'
// import { history } from 'umi'
import { useTranslation } from 'react-i18next'
const Report: React.FC<{
  productKey: any
  deviceId: any
  deviceName: any
  activeTabKey: string
  activeBtnKey: string
  confInfo: any
  deviceIsOnline: any //切换设备的当时状态
  onChangeDisable: any
}> = ({
  productKey,
  deviceId,
  deviceName,
  activeTabKey,
  activeBtnKey,
  confInfo,
  deviceIsOnline = false,
  onChangeDisable,
}) => {
  const { t } = useTranslation('monitoring')
  const { i18n } = useTranslation()
  const navigateTo = useNavigate()
  const [form] = Form.useForm()
  const [isOpenDebugger, setIsOpenDebugger] = useState(false)
  const queryClient = useQueryClient()
  const [logStartTime, setLogStartTime] = useState<any>()
  const [timer, setTimeer] = useState<any>() //状态轮询
  const [logTimer, setLogTimeer] = useState<any>() //日志轮询
  //服务或事件的option项
  const [eventOrSeviceSel, setEventOrSeviceSel] = useState()
  //打开调试
  const onOpenDebugger = useCallback(async () => {
    if (!deviceId) return
    const res = await DebuggingApi.startDeviceEmulator({
      did: deviceId,
    })
    if (res.code === 200) {
      setIsOpenDebugger(true)
      setLogStartTime(new Date(dayjs().format('YYYY-MM-DD HH:mm:ss')).getTime())
    }
  }, [deviceId])

  //停止调试
  const onStopDebugger = useCallback(async () => {
    if (!deviceId) return
    const res = await DebuggingApi.stopDeviceEmulator({
      did: deviceId,
    })
    if (res.code === 200) {
      setIsOpenDebugger(false)
      onChangeDisable(false)
      clearInterval(timer)
      clearInterval(logTimer)
      setLogStartTime(undefined)
      setEventOrSeviceSel(undefined)
      form?.resetFields()
    }
  }, [deviceId, form, logTimer, onChangeDisable, timer])

  // 获取设备状态 如果离线了 停止调试
  const { data: deviceIsOnlineByNew } = useQuery(['deviceIsOnlineByNew', deviceId], async () => {
    if (!deviceId) return
    const res: any = await DebuggingApi.getDeviceStatus({
      did: deviceId,
    })
    if (res.code === 200) {
      if (res.data?.onlineStatus !== 'ONLINE') {
        onStopDebugger()
      }
      return !!(res.data?.onlineStatus === 'ONLINE')
    }
  })

  //设备离线状态下 点击启动调试 每分钟查询设备状态
  useEffect(() => {
    if (!deviceIsOnline && isOpenDebugger) {
      setTimeer(
        setInterval(function () {
          queryClient.fetchQuery(['deviceIsOnlineByNew', deviceId])
        }, 60000),
      )
    }
  }, [deviceId, deviceIsOnline, isOpenDebugger, queryClient])

  //产品和设备禁用
  useEffect(() => {
    if (deviceId && !deviceIsOnline && isOpenDebugger) {
      onChangeDisable(true)
    }
  }, [deviceId, deviceIsOnline, isOpenDebugger, onChangeDisable])
  useEffect(() => {
    if (!deviceId) {
      setIsOpenDebugger(false)
      onChangeDisable(false)
      clearInterval(timer)
      clearInterval(logTimer)
      setLogStartTime(undefined)
      setEventOrSeviceSel(undefined)
      form?.resetFields()
    }
  }, [deviceId, form, logTimer, onChangeDisable, productKey, timer])

  //设备在线状态 直接开启调试 且没有停止调试按钮
  useEffect(() => {
    if (deviceIsOnline) {
      onOpenDebugger()
      onChangeDisable(false)
      setLogStartTime(new Date(dayjs().format('YYYY-MM-DD HH:mm:ss')).getTime())
    }
  }, [deviceIsOnline, logTimer, onChangeDisable, onOpenDebugger])

  //配置区内容
  const handleModelData = useCallback((data: any) => {
    return data.map((item: any) => {
      return {
        label: item?.name,
        value: item?.identifier,
        outputData: item?.outputData,
        inputData: item?.inputData,
      }
    })
  }, [])
  const { data: modelList } = useQuery(['modelPage', productKey], async () => {
    if (!productKey) {
      return undefined
    }
    const res: any = await ModelApi.getModelPage({
      productKey: productKey,
    })
    return {
      // property:
      //   res.data?.properties?.filter(
      //     (items: { dataType: { type: string } }) =>
      //       !['STRUCT', 'ARRAY'].includes(items.dataType.type),
      //   ) || [],
      property: res.data?.properties || [],
      event: handleModelData(res.data?.events) || [],
      service: handleModelData(res.data?.services) || [],
    }
  })
  const formList = useMemo(() => {
    if (!modelList) return []
    return modelList?.[confInfo?.type]
  }, [confInfo?.type, modelList])

  //服务或事件的seL项
  const eventOrSeviceSelItem = useMemo(() => {
    if (activeBtnKey === 'invokeService') {
      return formList?.filter((item: any) => item.value === eventOrSeviceSel)?.[0]?.inputData
    }
    return formList?.filter((item: any) => item.value === eventOrSeviceSel)?.[0]?.outputData
  }, [activeBtnKey, eventOrSeviceSel, formList])
  useEffect(() => {
    setEventOrSeviceSel(undefined)
    form?.resetFields()
  }, [activeBtnKey, activeTabKey, productKey, deviceId, form])

  // 上报
  const { mutate: onSubmitData, isLoading } = useMutation(['onSubmitData'], async (v: any) => {
    if (v.type === 'postProperties') {
      return await DebuggingApi.postProperties(v?.param)
    }
    if (v.type === 'postPropertiesReply') {
      return await DebuggingApi.postPropertiesReply(v?.param)
    }
    if (v.type === 'postEvent') {
      return await DebuggingApi.postEvent(v?.param)
    }
    if (v.type === 'postServiceReply') {
      return await DebuggingApi.postServiceReply(v?.param)
    }
    if (v.type === 'invokeService') {
      return await DebuggingApi.invokeService(v?.param)
    }
  })
  const onFormFinish = useCallback(
    (value: any) => {
      console.log(value, Object.values(value), 'value')
      console.log(eventOrSeviceSelItem, 'eventOrSeviceSelItem')
      //服务或事件
      if (eventOrSeviceSelItem) {
        eventOrSeviceSelItem?.map(
          (items: {
            dataType: {
              type: string
            }
            identifier: string | number
          }) => {
            if (items?.dataType?.type === 'DATE' && value[items.identifier]) {
              value[items.identifier] = new Date(
                dayjs(value[items.identifier])?.format('YYYY-MM-DD HH:mm:ss'),
              )?.getTime()
            }
            if (
              ['STRUCT', 'RAW', 'ARRAY'].includes(items?.dataType?.type) &&
              value[items.identifier]
            ) {
              value[items.identifier] = JSON.parse(value[items.identifier])
            }
          },
        )
      } else {
        //属性
        formList?.map(
          (item: {
            dataType: {
              type: string
            }
            identifier: string | number
          }) => {
            if (item?.dataType?.type === 'DATE' && value[item.identifier]) {
              value[item.identifier] = new Date(
                dayjs(value[item.identifier])?.format('YYYY-MM-DD HH:mm:ss'),
              )?.getTime()
            }
            if (
              ['STRUCT', 'RAW', 'ARRAY'].includes(item?.dataType?.type) &&
              value[item.identifier]
            ) {
              value[item.identifier] = JSON.parse(value[item.identifier])
            }
          },
        )
      }

      //属性上报
      if (activeBtnKey === 'postProperties') {
        if (
          Object.values(value)?.filter((item) => item !== undefined && item !== '' && item !== null)
            ?.length === 0
        ) {
          message.error(t('$请输入至少一个属性$'))
          return
        }
        const removeNullUndefined = Object.entries(value).reduce(
          (a, [k, v]) => (v === null || v === '' || v === undefined ? a : ((a[k] = v), a)),
          {},
        )
        onSubmitData({
          param: {
            did: deviceId,
            properties: removeNullUndefined,
          },
          type: 'postProperties',
        })
      }
      //属性回复
      if (activeBtnKey === 'postPropertiesReply') {
        const removeNullUndefined = Object.entries(value).reduce(
          (a, [k, v]) => (v === null || v === '' || v === undefined ? a : ((a[k] = v), a)),
          {},
        )
        onSubmitData({
          param: {
            did: deviceId,
            ...removeNullUndefined,
          },
          type: 'postPropertiesReply',
        })
      }
      //上报事件
      if (activeBtnKey === 'postEvent') {
        const propertieObj = {
          ...value,
        }
        delete propertieObj.event
        const removeNullUndefined = Object.entries(propertieObj).reduce(
          (a, [k, v]) => (v === null || v === '' || v === undefined ? a : ((a[k] = v), a)),
          {},
        )
        onSubmitData({
          param: {
            did: deviceId,
            identifier: value.event,
            outputData: removeNullUndefined,
          },
          type: 'postEvent',
        })
      }

      //服务回复
      if (activeBtnKey === 'postServiceReply') {
        const propertieObj = {
          ...value,
        }
        delete propertieObj.service
        delete propertieObj.id
        delete propertieObj.code
        delete propertieObj.msg
        const removeNullUndefined = Object.entries(propertieObj).reduce(
          (a, [k, v]) => (v === null || v === '' || v === undefined ? a : ((a[k] = v), a)),
          {},
        )
        onSubmitData({
          param: {
            did: deviceId,
            id: value.id,
            code: value.code,
            msg: value.msg,
            identifier: value.service,
            outputData: removeNullUndefined,
          },
          type: 'postServiceReply',
        })
      }

      //调用服务
      if (activeBtnKey === 'invokeService') {
        const propertieObj = {
          ...value,
        }
        delete propertieObj.service
        delete propertieObj.id
        const removeNullUndefined = Object.entries(propertieObj).reduce(
          (a, [k, v]) => (v === null || v === '' || v === undefined ? a : ((a[k] = v), a)),
          {},
        )
        onSubmitData({
          param: {
            did: deviceId,
            id: value.id,
            identifier: value.service,
            inputData: removeNullUndefined,
          },
          type: 'invokeService',
        })
      }
    },
    [activeBtnKey, deviceId, eventOrSeviceSelItem, formList, onSubmitData],
  )

  // 日志
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const params = useMemo(() => {
    return {
      did: deviceId,
      startTime: logStartTime,
      orders: 'create_time.desc',
      ...page,
    }
  }, [deviceId, logStartTime, page])
  const { isFetching, data: logList } = useQuery(['logList', params], async () => {
    if (!params?.did || !params?.startTime) {
      return {
        records: [],
        total: 0,
      }
    }
    const res: any = await DeviceApi.getDeviceServerLogPage({
      ...params,
      endTime: new Date(dayjs().format('YYYY-MM-DD HH:mm:ss')).getTime(),
    })
    return res.data
  })

  //每秒钟轮询
  useEffect(() => {
    if (logStartTime && isOpenDebugger) {
      queryClient.fetchQuery(['logList', params])
      setLogTimeer(
        setInterval(function () {
          queryClient.fetchQuery(['logList', params])
        }, 1000),
      )
    }
  }, [isOpenDebugger, logStartTime, params, queryClient])
  const updataLog = useCallback(() => {
    queryClient.fetchQuery(['logList', params])
  }, [params, queryClient])

  // 获取连接协议
  const { data: logTypeOp } = useQuery(['logTypeOp'], async () => {
    const res: any = await ModelApi.getDictItem({
      dictCode: 'SERVER_LOG_TYPE',
    })
    return res.data.map((item: any) => ({
      label: i18n.language === 'zh_CN' ? item.name : item.enName,
      value: item.code,
    }))
  })
  // 设备日志查看
  const [showLogDetail, setShowLogDetail] = useState(false)
  const [logData, setIogData] = useState<any>(null)
  const openDetaill = (record: any) => {
    setShowLogDetail(true)
    setIogData(record)
  }
  const onLogDeailCancel = () => {
    setShowLogDetail(false)
    setIogData(null)
  }

  //复制功能
  const onCopy = useCallback((v: string) => {
    handleCopyValue(`日志内容：${v}`)
      .then(() => {
        message.success(t('$复制成功$'))
      })
      .catch(() => {
        message.success(t('$复制失败，请手动复制$'))
      })
  }, [])

  // 表格操作栏配置
  const columns = useColumn(openDetaill, logTypeOp)

  // //路由变更时停止调试
  // useEffect(() => {
  //   const unlisten = history.listen((location) => {
  //     onStopDebugger()
  //   })
  //   return () => {
  //     unlisten()
  //   }
  // }, [onStopDebugger])

  return (
    <div className={styles.mainContent}>
      <div className={styles.debugger}>
        {!isOpenDebugger && (
          <div className={styles.openDebugger}>
            <Button type="primary" onClick={onOpenDebugger} disabled={!productKey || !deviceId}>
              {t('$启动调试$')}
            </Button>
            <span className={styles.tip}>{t('$请在页面上方选择产品与设备，并启动调试$')}</span>
          </div>
        )}
        {isOpenDebugger && (
          <div className={styles.configuration}>
            <div className={styles.title}>
              {t('$模拟的设备：$')}
              {deviceName}
            </div>
            <div className={styles.form}>
              <Form
                form={form}
                onFinish={onFormFinish}
                layout="vertical"
                labelCol={{
                  span: 24,
                }}
                wrapperCol={{
                  span: activeBtnKey === 'invokeProperties' ? 22 : 16,
                }}
              >
                {(formList?.length !== 0 || !confInfo?.hasProperty) &&
                  confInfo?.extraFormList?.map((item?: any) => {
                    return (
                      <Form.Item
                        name={item.name}
                        label={item.label}
                        rules={[
                          {
                            required: item.required,
                          },
                        ]}
                        key={item.name}
                      >
                        <Input
                          placeholder={`请输入${item.label}`}
                          maxLength={item.maxLength}
                          showCount
                        />
                      </Form.Item>
                    )
                  })}

                {confInfo?.type !== 'property' && formList?.length !== 0 && (
                  <div>
                    <Form.Item
                      name={confInfo?.type}
                      label={confInfo?.type === 'service' ? t('$服务$') : t('$事件$')}
                      rules={[
                        {
                          required: true,
                        },
                      ]}
                    >
                      <Select
                        options={formList}
                        placeholder={`请选择${
                          confInfo?.type === 'service' ? t('$服务$') : t('$事件$')
                        }`}
                        allowClear
                        showSearch
                        optionFilterProp="label"
                        value={eventOrSeviceSel}
                        onChange={(v) => {
                          setEventOrSeviceSel(v)
                        }}
                      />
                    </Form.Item>
                    {eventOrSeviceSelItem?.map((item?: any) => {
                      return (
                        <div key={item.identifier}>
                          <Property item={item} deviceId={deviceId} form={form} />
                        </div>
                      )
                    })}
                    {eventOrSeviceSelItem?.length === 0 && (
                      <div className={styles.nodata}>
                        <div className={styles.icon} />
                        {t('$暂无$')}
                        {activeBtnKey === 'invokeService' ? t('$输入参数$') : t('$输出参数$')}
                      </div>
                    )}
                  </div>
                )}

                {confInfo?.type !== 'property' && formList?.length === 0 && (
                  <div className={styles.nodata}>
                    <div className={styles.icon} />
                    {t('$暂无$')}
                    {confInfo?.type === 'service' ? t('$服务$') : t('$事件$')}
                  </div>
                )}
                {confInfo?.type === 'property' &&
                  confInfo?.hasProperty &&
                  formList?.length !== 0 &&
                  formList?.map((item?: any) => {
                    return (
                      <div key={item.identifier}>
                        <Property
                          item={item}
                          activeBtnKey={activeBtnKey}
                          deviceId={deviceId}
                          form={form}
                        />
                      </div>
                    )
                  })}
                {confInfo?.type === 'property' &&
                  confInfo?.hasProperty &&
                  formList?.length === 0 && (
                    <div className={styles.nodata}>
                      <div className={styles.icon} />
                      {t('$暂无属性$')}
                    </div>
                  )}
              </Form>
            </div>
            <div className={styles.bth}>
              {!deviceIsOnline && <Button onClick={onStopDebugger}>{t('$停止调试$')}</Button>}
              {confInfo?.value !== 'invokeProperties' && (
                <Button
                  type="primary"
                  onClick={() => form.submit()}
                  loading={isLoading}
                  disabled={formList?.length === 0 && confInfo?.hasProperty}
                >
                  {confInfo?.value !== 'invokeService' ? confInfo?.label : t('$发送指令$')}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className={styles.log}>
        <div className={styles.top}>
          <div className={styles.left}>
            <div className={styles.title}>{t('$调试日志$')}</div>
            <div
              className={cx(styles.gotoLog, {
                [styles.disable]: !productKey || !deviceId || !isOpenDebugger,
              })}
              onClick={() => {
                if (productKey && deviceId && isOpenDebugger) {
                  onStopDebugger()
                  navigateTo(`/monitoring/log?did=${deviceId}`)
                }
              }}
            >
              {t('$查看云端运行日志$')}
            </div>
          </div>
          <div
            className={cx(styles.logBtns, {
              [styles.disable]: !productKey || !deviceId || !isOpenDebugger,
            })}
          >
            <div className={styles.logBthItem} onClick={updataLog}>
              {t('$刷新$')}
            </div>
            <div
              className={styles.logBthItem}
              onClick={() => {
                setLogStartTime(new Date(dayjs().format('YYYY-MM-DD HH:mm:ss')).getTime())
              }}
            >
              {t('$清除$')}
            </div>
          </div>
        </div>

        <Table
          rowKey={() => {
            //设置4位随机数
            const charactors = '1234567890'
            let value = '',
              i,
              j
            for (j = 1; j <= 4; j++) {
              i = 10 * Math.random()
              value = value + charactors.charAt(i)
            }
            return value
          }}
          columns={columns}
          dataSource={logList?.records}
          pagination={{
            current: page.pageNum,
            pageSize: page.pageSize,
            total: logList?.total,
          }}
          onPageChange={setPage}
          loading={isFetching}
          scroll={{
            y: 320,
          }}
        />
      </div>

      <Modal
        open={showLogDetail}
        onCancel={onLogDeailCancel}
        title={t('$查看内容$')}
        footer={[
          <>
            {logData?.payload && (
              <Button key="copy" type="primary" onClick={() => onCopy(logData?.payload)}>
                {t('$复制$')}
              </Button>
            )}
            <Button key="back" onClick={onLogDeailCancel}>
              {t('$关闭$')}
            </Button>
          </>,
        ]}
      >
        <Row className={styles.logDetail}>
          <Col span={24}>
            <div className={styles.item}>
              {/* <div className={styles.label}>内容:</div> */}
              <div className={styles.value}>
                <span className={styles.content}> {logData?.payload || '--'}</span>
              </div>
            </div>
          </Col>
        </Row>
      </Modal>
    </div>
  )
}
export default Report
