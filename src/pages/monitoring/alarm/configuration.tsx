/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-10 11:16:54
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useMemo, useEffect } from 'react'
import { Table } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { _columns } from './const'
import { DeviceApi } from '@/api/device'
import DetailModal from './detail'
import { Modal } from 'antd'
import { useTranslation } from 'react-i18next'
const Configuration: React.FC<{
  activeKey: string
}> = ({ activeKey }) => {
  const { t } = useTranslation('monitoring')
  const { i18n } = useTranslation()
  const queryClient = useQueryClient()

  // 详情
  const [showDetail, setShowDetail] = useState(false)
  const [detailData, setDetailData] = useState({} as any)

  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const [searchParams, setSearchParams] = useState({})
  const params = useMemo(() => {
    return {
      ...page,
      ...searchParams,
      triggerTypeList:
        activeKey === 'configuration' ? ['PROPERTY_TRIGGER', 'EVENT_TRIGGER'] : ['OFF'],
    }
  }, [activeKey, page, searchParams])

  // 获取列表
  const { isFetching, data: alarmCenterList } = useQuery(['alarmCenterPage', params], async () => {
    const res: any = await DeviceApi.getAlarmCenterPage(params)
    return res.data
  })
  useEffect(() => {
    queryClient.fetchQuery(['alarmCenterPage', params])
  }, [activeKey, params, queryClient])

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
          queryClient.fetchQuery(['alarmCenterPage', params])
          return
        }
      },
    },
  )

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
          queryClient.fetchQuery(['alarmCenterPage', params])
          return
        }
      },
    },
  )

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    console.log(type)
    if (type === 'view') {
      setShowDetail(true)
      setDetailData(record)
    }
    if (type === 'alarmPush') {
      if (record.alarmStatus === 'ALARMEND') {
        return
      }
      Modal.confirm({
        title: t('$提示$'),
        content: `${t('$是否$')}${
          record?.alarmPushStatus === 'ALARM_PAUSE' ? t('$恢复告警推送$') : t('$解除告警推送$')
        }？`,
        onOk: () => {
          handleAlarm({
            alarmPushStatus: record?.alarmPushStatus,
            id: record?.alarmId,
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
            id: record?.alarmId,
          })
        },
      })
    }
  }

  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['view', 'alarmPush', 'removeAlarm'],
    onClick: onAction,
    fixed: 'right',
    width: i18n.language === 'zh_CN' ? 220 : 300,
    render: {
      alarmPush: (record: any) => (
        <a>{record?.alarmPushStatus === 'ALARM_PAUSE' ? t('$恢复推送$') : t('$解除推送$')}</a>
      ),
    },
    disabled: (item, record: any) => {
      // 告警结束后，解除告警推送、恢复告警推送、手动消警不可再点击
      return record.alarmStatus === 'ALARMEND' && (item === 'alarmPush' || item === 'removeAlarm')
    },
  })
  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          marginBottom: '12px',
        }}
      >
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
            setSearchParams(v)
            queryClient.fetchQuery(['alarmCenterPage', params])
          }}
          activeKey={activeKey}
        />
      </div>

      <Table
        rowKey="alarmId"
        columns={columns}
        dataSource={alarmCenterList?.records}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: alarmCenterList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />

      <DetailModal
        data={detailData}
        visible={showDetail}
        onCancel={() => {
          setShowDetail(false)
          setDetailData(null)
        }}
      />
    </div>
  )
}
export default Configuration
