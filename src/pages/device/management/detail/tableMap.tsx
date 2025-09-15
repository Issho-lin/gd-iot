/*
 * @Author: liuyue
 * @Date: 2023-05-15 15:07:45
 * @LastEditors: liuyue
 * @LastEditTime: 2024-01-16 10:40:19
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import styles from './index.module.less'
import { FuncButton, Table } from '@components'
import { detailMap } from './const'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DeviceApi, ModelApi } from '@/api/device'
import Search from './search'
import AddModal from './addModel'
import modal from 'antd/es/modal'
import DetailModal from './attributeDetail'
import ViewModal from './viewModal'
import { Button, Col, Form, Input, Modal, Row, message } from 'antd'
import dayjs from 'dayjs'
import Result from '../result'
import { handleCopyValue } from '@/utils/copy'
import { useTranslation } from 'react-i18next'

const TableMap: React.FC<{
  _type: string
  did: number
  productKey: string
  deviceNumber: string
  deviceName: string
  activeKey: string
  updataDid: (values: any) => void
  fetchDeviceList: () => void
  modelList: any
}> = ({
  _type,
  did,
  productKey,
  deviceNumber,
  deviceName,
  updataDid,
  activeKey,
  fetchDeviceList,
  modelList,
}) => {
  const { t } = useTranslation('device')
  const { i18n } = useTranslation()
  const queryClient = useQueryClient()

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

  //列表配置
  const info = useMemo(() => {
    const map = detailMap(modelList, logTypeOp, openDetaill)
    return map?.[_type]
  }, [_type, logTypeOp, modelList])

  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const [searchParams, setSearchParams] = useState<any>({})
  const params: any = useMemo(() => {
    //时间戳转YYYY-MM-DD HH:mm:ss格式
    // const s = dayjs(new Date(searchParams?.startTime)).format('YYYY-MM-DD HH:mm:ss')
    // const e = dayjs(new Date(searchParams?.endTime)).format('YYYY-MM-DD HH:mm:ss')
    // console.log('startTime:', s, 'endTime:', e)

    return {
      ...page,
      ...searchParams,
      did,
      startTime: ['serve', 'event', 'original', 'log'].includes(activeKey)
        ? searchParams?.startTime
        : undefined,
      endTime: ['serve', 'event', 'original', 'log'].includes(activeKey)
        ? searchParams?.endTime
        : undefined,
    }
  }, [activeKey, did, page, searchParams])

  //获取列表
  const { isLoading, data: pageList } = useQuery(['detailPage', activeKey, params], async () => {
    if (!params.did) {
      return {
        data: [],
        total: 0,
      }
    }
    if (['serve', 'event', 'original'].includes(activeKey)) {
      if (!params.did || !params?.startTime || !params?.endTime) {
        return {
          data: [],
          total: 0,
        }
      }
    }
    if (['log'].includes(activeKey)) {
      if (!did || !params?.startTime || !params?.endTime) {
        return {
          data: [],
          total: 0,
        }
      }
    }
    switch (activeKey) {
      case 'dynamicParameter':
        const dynamicParameterRes: any = await DeviceApi.getDeviceParameterPage(params)
        return {
          data: dynamicParameterRes?.data?.records,
          total: dynamicParameterRes?.data?.total,
        }
      case 'alarm':
        const alarmRes: any = await DeviceApi.getAlarmPage(params)
        return alarmRes.data
      case 'subdevice':
        const subdeviceRes: any = await DeviceApi.getSubDevicePage(params)
        return subdeviceRes.data
      case 'log':
        const logRes: any = await DeviceApi.getDeviceServerLogPage({
          ...params,
          did: did,
        })
        return logRes.data
      case 'attribute':
        const attributeRes: any = await DeviceApi.getPropertyReported({
          ...params,
          pageNum: undefined,
          pageSize: undefined,
        })
        const attributeData = attributeRes?.data.map((item: any) => {
          return {
            ...item,
            value: typeof item?.value === 'object' ? JSON.stringify(item?.value) : item?.value,
          }
        })
        return {
          data: attributeData,
        }
      case 'event':
        const eventRes: any = await DeviceApi.getEventRecordPage(params)
        const datas = eventRes?.data?.records?.map((item: any) => {
          return {
            ...item,
            outputData:
              item.outputData && item.outputData !== '{}' ? JSON.stringify(item.outputData) : '--',
          }
        })
        return {
          data: datas,
          total: eventRes?.data?.total,
        }
      case 'serve':
        const serviceRes: any = await DeviceApi.getServiceRecordPage(params)
        const data = serviceRes?.data?.records?.map((item: any) => {
          return {
            ...item,
            outputData:
              item.outputData && item.outputData !== '{}' ? JSON.stringify(item.outputData) : '--',
            inputData:
              item.inputData && item.inputData !== '{}' ? JSON.stringify(item.inputData) : '--',
          }
        })
        return {
          data: data,
          total: serviceRes?.data?.total,
        }
      case 'original':
        const originalRes: any = await DeviceApi.getDeviceRawDataPage(params)
        const v = originalRes?.data?.records
        return {
          data: v,
          total: originalRes?.data?.total,
        }
      default:
        return {
          data: [],
          total: 0,
          records: [],
        }
    }
  })

  // 新增子设备
  const [showModal, setShowModal] = useState(false)
  const onAdd = () => {
    setShowModal(true)
  }
  const onFinish = () => {
    setShowModal(false)
    queryClient.fetchQuery(['detailPage', activeKey, params])
    fetchDeviceList()
  }

  //子设备解除绑定
  const { mutate: onUnBind } = useMutation(
    ['onUnBindDevice'],
    async (param: { did: number }) => {
      return await DeviceApi.removeBindSubDevice(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code === 200) {
          queryClient.fetchQuery(['detailPage', activeKey, params])
          fetchDeviceList()
          return
        }
      },
    },
  )

  //设备告警
  const { mutate: handleAlarm } = useMutation(
    ['onHandleAlarm'],
    async (param: { alarmPushStatus: string; id: number }) => {
      if (param.alarmPushStatus === 'ALARM_PAUSE') {
        //恢复告警
        return await DeviceApi.recoverAlarm({
          id: param.id,
        })
      } else {
        //解除告警
        return await DeviceApi.relieveAlarm({
          id: param.id,
        })
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code === 200) {
          queryClient.fetchQuery(['detailPage', activeKey, params])
          fetchDeviceList()
          return
        }
      },
    },
  )
  const [showDetail, setShowDetail] = useState(false)
  const [attributeIdentifier, setAttributeIdentifier] = useState('')

  //手动消警
  const { mutate: handleCancelAlarm } = useMutation(
    ['onHandleAlarm'],
    async (param: { id: number }) => {
      return await DeviceApi.cancelAlarm({
        alarmRecordId: param.id,
      })
    },
    {
      onSuccess: ({ code }) => {
        if (code === 200) {
          queryClient.fetchQuery(['detailPage', activeKey, params])
          fetchDeviceList()
          return
        }
      },
    },
  )

  //原始数据查看功能
  const [showViewModal, setShowViewModal] = useState(false)
  const [viewData, setViewData] = useState<any>({})
  const onView = (record: any) => {
    setShowViewModal(true)
    setViewData(record?.content)
  }

  //动参编辑
  const [showDynamicParameter, setShowDynamicParameter] = useState(false)
  const [dynamicParameterForm] = Form.useForm()
  const [editParameterId, setEditParameterId] = useState()
  const { mutate: onEditDynamicParameterApi } = useMutation(
    ['editDynamicParameter'],
    async (param: DeviceApi.editDeviceParameterPageParam) => {
      const res = await DeviceApi.editDeviceParameterPage(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        setShowDynamicParameter(false)
        dynamicParameterForm.resetFields()
        setEditParameterId(undefined)
        queryClient.fetchQuery(['detailPage', activeKey, params])
        fetchDeviceList()
      },
    },
  )
  const onEditDynamicParameterFinish = useCallback(
    (values: { parameterValue: any }) => {
      if (!editParameterId) return
      onEditDynamicParameterApi({
        id: editParameterId,
        value: values.parameterValue,
      })
    },
    [editParameterId, onEditDynamicParameterApi],
  )

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    if (type === 'view') {
      if (activeKey === 'original') {
        onView(record)
        return
      }
      updataDid(record?.did)
    }
    if (type === 'unbind') {
      modal.confirm({
        title: t('$确认解除绑定【$') + record?.deviceName + t('$】吗？$'),
        onOk: () =>
          onUnBind({
            did: record?.did,
          }),
      })
    }
    if (type === 'alarm') {
      if (record.alarmStatus === 'ALARMEND') {
        return
      }
      Modal.confirm({
        title: t('$提示$'),
        content: `${t('$是否$')}${
          record?.alarmPushStatus === 'ALARM_PAUSE' ? t('$恢复推送$') : t('$解除推送$')
        }？`,
        onOk: () => {
          handleAlarm({
            alarmPushStatus: record?.alarmPushStatus,
            id: record?.id,
          })
        },
      })
    }
    if (type === 'removeAlarm') {
      Modal.confirm({
        title: t('$提示$'),
        content: t('$是否手动消警？$'),
        onOk: () => {
          handleCancelAlarm({
            id: record?.id,
          })
        },
      })
    }
    if (type === 'detail') {
      setShowDetail(true)
      setAttributeIdentifier(record?.identifier)
    }
    if (type === 'edit') {
      setShowDynamicParameter(true)
      dynamicParameterForm.setFieldsValue(record)
      setEditParameterId(record.id)
    }
  }

  // 表格操作栏配置
  const [columns] = useColumn({
    columns: info?.tableColumns,
    actions: info?.actions || [],
    onClick: onAction,
    fixed: 'right',
    width: info?.actionsWidth,
    render: {
      alarm: (record: any) => (
        <a>{record?.alarmPushStatus === 'ALARM_PAUSE' ? t('$恢复推送$') : t('$解除推送$')}</a>
      ),
    },
    disabled: (item, record: any) => {
      // 告警结束后，解除推送、恢复推送、手动消警不可再点击
      return record.alarmStatus === 'ALARMEND' && (item === 'alarm' || item === 'removeAlarm')
    },
  })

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
  const [form] = Form.useForm()
  useEffect(() => {
    setPage({
      pageNum: 1,
      pageSize: 10,
    })
    //默认当天
    if (['serve', 'event', 'original', 'log'].includes(activeKey)) {
      form.resetFields()
      form.setFieldsValue({
        time: [dayjs().startOf('day'), dayjs().endOf('day')],
      })
      setSearchParams({
        startTime: new Date(dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime(),
        endTime: new Date(dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime(),
        time: undefined,
      })
    } else {
      form.resetFields()
      setSearchParams({})
    }
  }, [activeKey, form])

  //同步
  const [synchroVisible, setSynchroVisible] = useState(false)

  //云端同步结果
  const [result, setResult] = useState<any>([])
  const onSynchro = useCallback(() => {
    Modal.confirm({
      title: t('$提示$'),
      content: t('$云端设备即将覆盖边端设备，是否确认同步？$'),
      onOk: async () => {
        const res: any = await DeviceApi.syncCloudDevice({
          did: did,
        })
        if (res.code === 200) {
          setSynchroVisible(true)
          setResult({
            successCount: res?.data?.filter((item: any) => !!item.flag)?.length,
            failedCount: res?.data?.filter((item: any) => !item.flag)?.length,
            success: res?.data?.filter((item: any) => !!item.flag),
            failed: res?.data?.filter((item: any) => !item.flag),
          })
          fetchDeviceList()
        }
      },
    })
  }, [did, fetchDeviceList])
  const onSynchroCancel = useCallback(() => {
    setSynchroVisible(false)
  }, [])
  return (
    <>
      {info.searchShow && (
        <div className={styles.search}>
          <Search
            form={form}
            onSearch={(v) => {
              setSearchParams(v)
              setPage((p) => ({
                ...p,
                pageNum: 1,
              }))
              queryClient.fetchQuery(['detailPage', activeKey, params])
            }}
            type={_type}
            activeKey={activeKey}
            modelList={modelList}
            logTypeOp={logTypeOp}
          />
          {info.addShow && <FuncButton code={['add']} onClick={onAdd} />}
          {info.syncShow && productKey === 'p33DHk9Y3yZD' && (
            <FuncButton
              code={['synchro']}
              render={{
                synchro: (
                  <Button
                    type="primary"
                    onClick={onSynchro}
                    style={{
                      marginLeft: '16px',
                    }}
                    disabled={pageList?.data?.length === 0}
                  >
                    {t('$同步$')}
                  </Button>
                ),
              }}
            />
          )}
        </div>
      )}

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
        dataSource={pageList?.data || []}
        pagination={
          activeKey === 'attribute'
            ? false
            : {
                current: page.pageNum,
                pageSize: page.pageSize,
                total: pageList?.total || 0,
              }
        }
        onPageChange={setPage}
        loading={isLoading}
        scroll={{
          x: 940,
        }}
      />

      <AddModal
        visibility={showModal}
        onCancel={() => {
          setShowModal(false)
        }}
        onFinish={onFinish}
        did={did}
        deviceName={deviceName}
      />

      <DetailModal
        visibility={showDetail}
        did={did}
        identifier={attributeIdentifier}
        onCancel={() => {
          setShowDetail(false)
          setAttributeIdentifier('')
        }}
      />

      <ViewModal
        visible={showViewModal}
        onCancel={() => {
          setShowViewModal(false)
        }}
        data={viewData}
      />

      <Modal
        open={showLogDetail}
        onCancel={onLogDeailCancel}
        title={t('$查看详情$')}
        footer={[
          <Button key="back" onClick={onLogDeailCancel}>
            {t('$关闭$')}
          </Button>,
        ]}
      >
        <Row className={styles.logDetail}>
          <Col span={24}>
            <div className={styles.item}>
              <div className={styles.label}>Topic:</div>
              <div className={styles.value}> {logData?.topic || '--'}</div>
            </div>
          </Col>
          <Col span={24}>
            <div className={styles.item}>
              <div className={styles.label}>{t('$时间:$')}</div>
              <div className={styles.value}>
                {' '}
                {logData?.time ? dayjs(logData?.time).format('YYYY-MM-DD HH:mm:ss') : '--'}
              </div>
            </div>
          </Col>
          <Col span={24}>
            <div className={styles.item}>
              <div className={styles.label}>{t('$内容:$')}</div>
              <div className={styles.value}>
                <span className={styles.content}> {logData?.payload || '--'}</span>
                {logData?.payload && (
                  <span className={styles.copy} onClick={() => onCopy(logData?.payload)}>
                    {t('$复制$')}
                  </span>
                )}
              </div>
            </div>
          </Col>
        </Row>
      </Modal>

      <Modal
        title={t('$编辑动参$')}
        open={showDynamicParameter}
        width={760}
        onOk={() => dynamicParameterForm.submit()}
        onCancel={() => {
          dynamicParameterForm.resetFields()
          setShowDynamicParameter(false)
          setEditParameterId(undefined)
        }}
      >
        <Form
          form={dynamicParameterForm}
          onFinish={onEditDynamicParameterFinish}
          labelCol={{
            span: 6,
          }}
          wrapperCol={{
            span: 16,
          }}
        >
          <Form.Item
            name="parameterName"
            label={t('$动参名称$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$支持中英文和数字及-（）/ . #$')}
              maxLength={64}
              disabled
              showCount
            />
          </Form.Item>
          <Form.Item
            name="parameterIdentify"
            label={t('$动参标识符$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$支持英文和数字及-（）/ . #$')}
              maxLength={64}
              showCount
              disabled
            />
          </Form.Item>
          <Form.Item name="parameterValue" label={t('$动参值$')}>
            <Input.TextArea placeholder={t('$请填写动参值$')} rows={4} maxLength={64} />
          </Form.Item>
        </Form>
      </Modal>

      <Result result={result} onModalCancel={onSynchroCancel} visible={synchroVisible} />
    </>
  )
}
export default TableMap
