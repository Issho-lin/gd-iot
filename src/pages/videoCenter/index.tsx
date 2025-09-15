/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-08-08 14:56:44
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-11 10:31:38
 * @Description: 产品管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { useState, useMemo, useCallback } from 'react'
import { Table, Title } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useColumns } from './const'
import AddModal from './add'
import { Form } from 'antd'
import Channel from './channel'
import { VideoApi } from '@api'
import SynModal from './synProgress'
import { useTranslation } from 'react-i18next'
const VideoCenter: React.FC = () => {
  const { t } = useTranslation('videoCenter')
  const queryClient = useQueryClient()
  const [id, setId] = useState<number | null>(null)

  // 编辑
  const [showModal, setShowModal] = useState(false)
  const [form] = Form.useForm()

  //通道列表
  const [channelShow, setChannelShow] = useState(false)

  //同步进度
  const [synShow, setSynShow] = useState(false)

  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const params = useMemo(() => {
    return {
      ...page,
      orders: 'create_time.desc',
    }
  }, [page])

  // 获取列表
  const { isFetching, data: videoList } = useQuery(['videoCenter', params], async () => {
    const res: any = await VideoApi.getDevicePage(params)
    return {
      total: res?.data?.total,
      records: res?.data?.records || [],
    }
  })

  // 编辑接口
  const { mutate: onAddOrUpdataFinish, isLoading } = useMutation(
    ['addOrUpdateVideoPage'],
    async (param: any) => {
      const res: any = await VideoApi.updateDevicePage(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        setShowModal(false)
        form.resetFields()
        queryClient.fetchQuery(['videoCenter', params])
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteVideoPage'],
    async (param: { deviceId: number }) => {
      const res: any = await VideoApi.deleteTag(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && videoList?.records.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          queryClient.fetchQuery(['videoCenter', params])
        }
      },
    },
  )

  // 修改流传输模式
  const { mutate: updataTransport } = useMutation(
    ['updataTransport'],
    async (param: { deviceId: number; mode: string }) => {
      const res: any = await VideoApi.updataTransport(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        queryClient.fetchQuery(['videoCenter', params])
      },
    },
  )

  // 表格操作事件
  const onAction = async (type: string, record: any) => {
    console.log(type)
    if (type === 'edit') {
      setShowModal(true)
      const etx = []
      if (!!record.ssrcCheck) {
        etx.push('ssrcCheck')
      }
      if (!!record.asMessageChannel) {
        etx.push('asMessageChannel')
      }
      if (!!record.broadcastPushAfterAck) {
        etx.push('broadcastPushAfterAck')
      }
      const allData = videoList?.records?.filter(
        (item: any) => item.deviceId === record.deviceId,
      )?.[0]
      form.setFieldsValue({
        ...allData,
        etx: etx,
        mediaServerId: !!allData?.mediaServerId
          ? allData?.mediaServerId === 'auto'
            ? t('$自动负载最小$')
            : 'zlmediakit-71'
          : undefined,
      })
      setId(record.deviceId)
    }
    if (type === 'delete') {
      onDelete({
        deviceId: record.deviceId,
      })
    }
    if (type === 'synchro') {
      const res: any = await VideoApi.syncDevice({
        deviceId: record.deviceId,
      })
      if (res.code === 200) {
        setId(record.deviceId)
        setSynShow(true)
      }
    }
    if (type === 'channel') {
      setId(record.deviceId)
      setChannelShow(true)
    }
  }
  const onChangeTransport = useCallback(
    (param: { deviceId: number; mode: string }) => {
      updataTransport(param)
    },
    [updataTransport],
  )

  // 表格操作栏配置
  const [columns] = useColumn({
    columns: useColumns(onChangeTransport),
    actions: ['edit', 'delete', 'synchro', 'channel'],
    onClick: onAction,
    fixed: 'right',
    width: 150,
    deleteTip: (record: any) => {
      return `${t('$确认删除$')}【${record.name}】${t('$吗$')}`
    },
  })
  return (
    <Main>
      <Title />

      <Table
        rowKey="deviceId"
        columns={columns}
        dataSource={videoList?.records}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: videoList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />

      <AddModal
        form={form}
        visible={showModal}
        onFinish={onAddOrUpdataFinish}
        onCancel={() => {
          setShowModal(false)
          setId(null)
          form.resetFields()
        }}
        id={id}
        confirmLoading={isLoading}
      />

      <Channel
        // @ts-ignore
        id={id}
        visible={channelShow}
        onCancel={() => {
          setChannelShow(false)
          setId(null)
        }}
      />

      <SynModal
        visible={synShow}
        onCancel={() => {
          setSynShow(false)
          setId(null)
          queryClient.fetchQuery(['videoCenter', params])
        }}
        id={id}
      />
    </Main>
  )
}
export default VideoCenter
