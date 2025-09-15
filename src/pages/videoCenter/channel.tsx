/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-08-08 14:56:44
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-11 10:37:22
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useMemo, useCallback } from 'react'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useChannelColumns } from './const'
import { Drawer, Form } from 'antd'
import { Button, Icon, Table } from '@components'

import SearchForm from './search'
import { VideoApi } from '@api'
import AddChannel from './addChannel'
import { useTranslation } from 'react-i18next'

import VideoPlay from './play'
import VideoRecord from './record'

const Channel: React.FC<{
  onCancel: () => void
  visible: boolean
  id?: number
}> = ({ onCancel, visible, id }) => {
  const { t } = useTranslation('videoCenter')
  const queryClient = useQueryClient()
  const [channelId, setChannelId] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  // 编辑
  const [showModal, setShowModal] = useState(false)
  const [form] = Form.useForm()

  //视频播放
  const [showVideo, setShowVideo] = useState(false)
  const [videoSource, setVideoSource] = useState('')
  const [videoDestroy, setVideoDestroy] = useState(false)

  //视频录像
  const [showVideoRecord, setShowVideoRecord] = useState(false)

  const [hasAudio, setHasAudio] = useState(false)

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
      deviceId: id,
      orders: 'create_time.desc',
    }
  }, [id, page, searchParams])

  // 获取列表
  const { isFetching, data: channelList } = useQuery(
    ['channelPage', visible, id, params],
    async () => {
      if (!id || !visible) {
        return {
          total: 0,
          records: [],
        }
      } else {
        const res: any = await VideoApi.getChannelPage(params)
        return {
          total: res?.data?.total,
          records: res?.data?.records || [],
        }
      }
    },
  )

  // 编辑接口
  const { mutate: onAddOrUpdataFinish, isLoading } = useMutation(
    ['addOrUpdateChannelPage'],
    async (param: any) => {
      const allData = channelList?.records?.filter((item: any) => item.channelId === channelId)?.[0]
      const res: any = await VideoApi.updateChannelPage({
        ...allData,
        ...param,
      })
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
        setChannelId(null)
        form.resetFields()
        queryClient.fetchQuery(['channelPage', visible, id, params])
      },
    },
  )

  // 修改流传输模式
  const { mutate: updataTransport } = useMutation(
    ['updataStreamIdentification'],
    async (param: { deviceId: number; channelId: number; streamIdentification: string }) => {
      const res: any = await VideoApi.updataStreamIdentification(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        setChannelId(null)
        queryClient.fetchQuery(['channelPage', visible, id, params])
      },
    },
  )

  // 表格操作事件
  const onAction = async (type: string, record: any) => {
    setChannelId(record.deviceId)
    if (type === 'edit') {
      setShowModal(true)
      form.setFieldsValue({
        ...record,
        deviceId: id,
        channelId: record.deviceId,
        gbId: record.id,
        longitude:
          (!record.longitude && !record.latitude) ||
          (record.longitude === 0 && record.latitude === 0)
            ? ''
            : record.longitude + ',' + record.latitude,
      })
    }
    if (type === 'video') {
      if (id) {
        setLoading(true)
        const res: any = await VideoApi.startPlay({
          deviceId: id,
          channelId: record.deviceId,
        })
        setLoading(false)
        if (res.code !== 200) {
          return
        }
        setVideoDestroy(false)
        setShowVideo(true)

        const { ws_flv, wss_flv } = res?.data

        if (window.location.protocol === 'https:') {
          setVideoSource(wss_flv)

          console.log('wss_flv：' + wss_flv)
        } else {
          setVideoSource(ws_flv)

          console.log('ws_flv：' + ws_flv)
        }

        setHasAudio(record.hasAudio)
        queryClient.fetchQuery(['channelPage', visible, id, params])
      }
    }
    if (type === 'stop') {
      if (id) {
        const res: any = await VideoApi.stopPlay({
          deviceId: id,
          channelId: record.deviceId,
        })
        if (res.code !== 200) {
          return
        }
        queryClient.fetchQuery(['channelPage', visible, id, params])
      }
    }
    if (type === 'videoRecord') {
      setShowVideoRecord(true)
      setHasAudio(record.hasAudio)
    }
  }
  const onChangeTransport = useCallback(
    (v: string, record: any) => {
      if (!id) return
      updataTransport({
        deviceId: id,
        channelId: record?.deviceId,
        streamIdentification: v,
      })
    },
    [id, updataTransport],
  )
  const onCheck = useCallback(
    async (v: boolean, record: any) => {
      const res: any = await VideoApi.updateChannelAudio({
        channelId: record.id,
        audio: !!v,
      })
      if (res.code !== 200) {
        return
      }
      queryClient.fetchQuery(['channelPage', visible, id, params])
    },
    [id, params, queryClient, visible],
  )

  // 表格操作栏配置
  const [columns] = useColumn({
    columns: useChannelColumns(onChangeTransport, onCheck, id),
    actions: ['edit', 'video', 'stop', 'videoRecord'],
    onClick: onAction,
    fixed: 'right',
    width: 185,
    render: {
      stop: (record: any) => (!!record?.streamId ? <a>{t('$停止$')}</a> : null),
      video: (record: any) => (
        <Button type="link" size="small" loading={loading && channelId === record.deviceId}>
          {t('$播放$')}
        </Button>
      ),
    },
  })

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
          onClick={onCancel}
          style={{
            cursor: 'pointer',
          }}
        >
          <Icon name="back" size={20} />
          {t('$通道列表$')}
        </div>
      }
    >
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
            queryClient.fetchQuery(['channelPage', visible, id, params])
          }}
        />
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={channelList?.records}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: channelList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />

      <AddChannel
        form={form}
        visible={showModal}
        onFinish={onAddOrUpdataFinish}
        onCancel={() => {
          setShowModal(false)
          setChannelId(null)
          form.resetFields()
        }}
        id={id}
        channelId={channelId}
        confirmLoading={isLoading}
      />
      {!videoDestroy && (
        <VideoPlay
          visible={showVideo}
          deviceId={id}
          channelId={channelId}
          onCancel={() => {
            setShowVideo(false)
            setVideoSource('')
            setTimeout(() => {
              setVideoDestroy(true)
            }, 500)
          }}
          videoUrl={videoSource}
          hasAudio={hasAudio}
        />
      )}

      <VideoRecord
        deviceId={id}
        channelId={channelId}
        visible={showVideoRecord}
        hasAudio={hasAudio}
        onCancel={() => {
          setShowVideoRecord(false)
        }}
      />
    </Drawer>
  )
}
export default Channel
