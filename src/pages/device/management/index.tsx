/*
 * @Author:liuyue
 * @Date: 2023-05-15 15:05:50
 * @LastEditors: liuyue
 * @LastEditTime: 2024-05-28 15:47:21
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { useState, useMemo, useCallback, useEffect } from 'react'
import { FuncButton, Table, Title } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { _columns } from './const'
import AddModal from './add'
import { Button, Form, Space } from 'antd'
import { DeviceApi, TagApi } from '@/api/device'
import Detail from './detail/index'
import { BasicApi } from '@api'
import BatchDelete from './batchDelete'
import Import from './import'
import ImportParameter from './importParameter'
import { useTranslation } from 'react-i18next'
import Video from '@/components/video/easyPlay'

const DeviceMangement: React.FC = () => {
  const { t } = useTranslation('device')
  const tagParams = useMemo(() => {
    return {
      pageNum: 1,
      pageSize: 1000,
      tagType: 'DEVICE',
      orders: 'create_time.desc',
    }
  }, [])

  // 标签下拉
  const { data: tagOption } = useQuery(['tagPage', tagParams], async () => {
    const res: any = await TagApi.getTagPage(tagParams)
    const op = res.data?.records?.map((item: { tagName: any; id: any }) => {
      return {
        label: item.tagName,
        value: item.id,
      }
    })
    return op
  })

  //获取url上的did参数
  const didFromUrl = new URLSearchParams(window.location.search).get('did')
  const isModelDevice = new URLSearchParams(window.location.search).get('isModelDevice')

  // 详情
  const [showDetail, setShowDetail] = useState(false)
  const [detailData, setDetailData] = useState<any>(null)
  const [openSubDevice, setOpenSubDevice] = useState(false)
  // 新增编辑
  const [showModal, setShowModal] = useState(false)
  const onAdd = () => {
    setShowModal(true)
    setDetailData(null)
  }
  const [form] = Form.useForm()

  //批量删除
  const [deleteVisible, setDeleteVisible] = useState(false)
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([])
  const [selectedRows, setSelectedRows] = useState<any[]>([])

  // 列表
  const queryClient = useQueryClient()
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const [searchParams, setSearchParams] = useState({})
  const params = useMemo(() => {
    return {
      ...page,
      ...searchParams,
    }
  }, [page, searchParams])

  // 获取列表
  const { isFetching, data: deviceList } = useQuery(['deviceList', params], async () => {
    const res: any = await DeviceApi.getDevicePage(params)
    if (didFromUrl) {
      //产品跳转过来的
      setShowDetail(true)
      setOpenSubDevice(false)
      if (res.data?.data?.[0]?.did === didFromUrl) {
        setDetailData(res.data?.data?.[0])
      }
    }
    const key = res?.data?.data?.map((item: { did: any }) => {
      return item?.did
    })
    setSelectedRows((p: any) => [
      ...p?.filter((item: { did: any }) => {
        return key?.includes(item?.did)
      }),
    ])
    setSelectedRowKeys((p) => [
      ...p?.filter((item) => {
        return key?.includes(item)
      }),
    ])
    return res.data
  })
  useEffect(() => {
    //跳转过来的
    if (didFromUrl) {
      setSearchParams((p) => ({
        ...p,
        queryParam: didFromUrl,
      }))
    }
  }, [didFromUrl])

  // 是否是演示环境
  const { data: isShow } = useQuery(['isShow', params], async () => {
    const res: any = await BasicApi.getSystemInfo()
    const environment = res?.data?.environment
    return environment && ['uat', 'k8s-test', 'show']?.includes(environment)
  })
  const fetchDeviceList = useCallback(() => {
    queryClient.fetchQuery(['deviceList', params])
  }, [params, queryClient])

  // 新增编辑接口
  const { mutate: onAddOrUpdataFinish, isLoading } = useMutation(
    ['addOrUpdatDevicePage'],
    async (param: DeviceApi.ReqAddDevice) => {
      if (!detailData) {
        // 新增
        const res = await DeviceApi.addDevice(param)
        return {
          code: res.code,
          type: 'add',
        }
      }
      const res = await DeviceApi.updateDevice(param)
      return {
        code: res.code,
        type: 'edit',
      }
    },
    {
      onSuccess: ({ code, type }) => {
        if (code !== 200) {
          return
        }
        setShowModal(false)
        form.resetFields()
        if (type === 'edit' || page.pageNum === 1) {
          fetchDeviceList()
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )

  // 删除设备
  const { mutate: onDelete } = useMutation(
    ['deleteDevicePage'],
    async (param: { did: number }) => {
      return await DeviceApi.deleteDevicePage(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && deviceList?.data.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          fetchDeviceList()
        }
      },
    },
  )

  //视频播放
  const [showVideo, setShowVideo] = useState(false)
  const [deviceName, setDeviceName] = useState('')
  const [videoSource, setVideoSource] = useState('')

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    switch (type) {
      case 'edit':
        setShowModal(true)
        setDetailData(record)
        form.setFieldsValue(record)
        form.setFieldsValue({
          ...record,
          tagIds: record?.tags?.map((item: any) => item.tagId),
        })
        break
      case 'detail':
        setShowDetail(true)
        setOpenSubDevice(false)
        setDetailData(record)
        break
      case 'subdevice':
        setShowDetail(true)
        setOpenSubDevice(true)
        setDetailData(record)
        break
      case 'delete':
        onDelete({
          did: record.did,
        })
        break
      case 'video':
        setShowVideo(true)
        setDeviceName(record.deviceName)
        // const res: any = await DeviceApi.videoDevice({
        //   did: record.did,
        //   identifier: 'RealPlay',
        //   inputData: {},
        // })
        //setVideoSource(res.data?.result?.outputData?.Url || '')
        //setVideoSource(`http://10.245.3.158/live/${record.did}.live.flv`)

        setVideoSource('http://10.245.3.85/live/2.live.flv')
        break
      case 'remoteDebugging':
        const url = 'http://' + record?.deviceNumber?.toLowerCase() + '.iot-edge.gemdale-st.com'
        window.open(url)
        break
      default:
        break
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['detail', 'edit', 'delete', 'subdevice', 'video', 'remoteDebugging'],
    onClick: onAction,
    fixed: 'right',
    width: 160,
    deleteTip: (record: any) => {
      return `${t('$确认删除$')}【${record.deviceName}】${t('$吗$')}`
    },
    render: {
      // 只有网关设备才有子设备管理
      subdevice: (record: any) =>
        record?.nodeType === 'GATEWAY' ? <a>{t('$子设备管理$')}</a> : null,
      video: (record: any) => {
        return isShow && record?.productKey === '4EB6dWk2TicM' ? <a>{t('$播放$')}</a> : null
      },
      remoteDebugging: (record: any) => {
        return record?.productKey === 'p33DHk9Y3yZD' ? <a>{t('$远程调试$')}</a> : null
      },
    },
    disabled: (item, record: any) => {
      // 设备在线才能播放
      return record.onlineStatus !== 'ONLINE' && item === 'video'
    },
  })

  //批量删除
  const onCancel = useCallback(() => {
    setDeleteVisible(false)
  }, [])
  const onCheckBatchDelete = useCallback(() => {
    fetchDeviceList()
    onCancel()
  }, [fetchDeviceList, onCancel])
  const onRowSelect = useCallback(
    (
      row: {
        did: number
      },
      selected: any,
    ) => {
      if (selected) {
        setSelectedRowKeys((keys) => [...keys, row.did])
        setSelectedRows((rows) => [...rows, row])
      } else {
        setSelectedRowKeys((keys) => {
          return keys.filter((k) => k !== row.did)
        })
        setSelectedRows((rows) => {
          return rows.filter((r) => r.did !== row.did)
        })
      }
    },
    [],
  )
  const onSelectAll = useCallback((selected: any, selectedRow: any) => {
    if (selected) {
      const ary = selectedRow.filter((item: any) => !!item && !!item.did)
      setSelectedRowKeys((p) => [...new Set([...p, ...ary?.map((items: any) => items?.did)])])
      setSelectedRows((p) => [...new Set([...p, ...ary])])
    } else {
      setSelectedRows([])
      setSelectedRowKeys([])
    }
  }, [])
  const onBatchDelete = useCallback(() => {
    setDeleteVisible(true)
  }, [])

  //导入
  const [importVisible, setImportVisible] = useState(false)
  const [importForm] = Form.useForm()
  const onImport = useCallback(() => {
    setImportVisible(true)
  }, [])
  const importFinish = useCallback(() => {
    if (page.pageNum === 1) {
      fetchDeviceList()
    } else {
      setPage((p) => ({
        ...p,
        pageNum: 1,
      }))
    }
  }, [fetchDeviceList, page.pageNum])

  //导入动参
  const [importParameterVisible, setImportParameterVisible] = useState(false)
  const [importParameterForm] = Form.useForm()
  const onParameterImport = useCallback(() => {
    setImportParameterVisible(true)
  }, [])
  const importParameterFinish = useCallback(() => {
    if (page.pageNum === 1) {
      fetchDeviceList()
    } else {
      setPage((p) => ({
        ...p,
        pageNum: 1,
      }))
    }
  }, [fetchDeviceList, page.pageNum])
  return (
    <Main>
      <Title>
        <Space
          style={{
            display: 'flex',
          }}
          align="baseline"
        >
          <FuncButton
            code={['add', 'import']}
            render={{
              add: (
                <Button type="primary" onClick={onAdd}>
                  {t('$新增$')}
                </Button>
              ),
              import: (
                <Button
                  type="primary"
                  onClick={onImport}
                  style={{
                    marginLeft: '16px',
                  }}
                >
                  {t('$导入设备$')}
                </Button>
              ),
            }}
          />

          <FuncButton
            code={['import']}
            render={{
              import: (
                <Button
                  type="primary"
                  onClick={onParameterImport}
                  style={{
                    marginLeft: '8px',
                  }}
                >
                  {t('$导入动参$')}
                </Button>
              ),
            }}
          />

          <FuncButton
            code={['batchDelete']}
            render={{
              batchDelete: (
                <Button
                  type="primary"
                  onClick={onBatchDelete}
                  style={{
                    marginLeft: '10px',
                  }}
                  disabled={!selectedRowKeys.length}
                >
                  {t('$批量删除$')}
                </Button>
              ),
            }}
          />
        </Space>
      </Title>
      <Space
        style={{
          display: 'flex',
          float: 'right',
          marginBottom: 8,
        }}
        align="baseline"
      >
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))

            //清除url上的参数
            if (didFromUrl) {
              window.history?.replaceState({}, '', window.location.pathname)
              setSearchParams({
                ...v,
                queryParam: '',
              })
            } else {
              setSearchParams(v)
              queryClient.fetchQuery(['deviceList', params])
            }
          }}
          didFromUrl={didFromUrl}
          tagOption={tagOption}
        />
      </Space>
      <Table
        rowKey="did"
        columns={columns}
        dataSource={deviceList?.data || []}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: deviceList?.total,
        }}
        onPageChange={(pages) => {
          setSelectedRowKeys([])
          setSelectedRows([])
          setPage({
            ...pages,
          })
        }}
        loading={isFetching}
        rowSelection={{
          type: 'checkbox',
          onSelect: onRowSelect,
          selectedRowKeys,
          onSelectAll: onSelectAll,
        }}
      />
      <Detail
        visible={showDetail}
        onCancel={() => {
          setShowDetail(false)
          setOpenSubDevice(false)
          setDetailData(null)
        }}
        openSubDevice={openSubDevice}
        detailData={detailData}
        fetchDeviceList={fetchDeviceList}
        isModelDevice={isModelDevice}
      />

      <AddModal
        form={form}
        visible={showModal}
        onFinish={onAddOrUpdataFinish}
        onCancel={() => {
          setShowModal(false)
          setDetailData(null)
          form.resetFields()
        }}
        detailData={detailData}
        confirmLoading={isLoading}
        tagOption={tagOption}
      />

      <BatchDelete
        visible={deleteVisible}
        onCancel={onCancel}
        onOk={onCheckBatchDelete}
        selectedRowKeys={selectedRowKeys}
        selectedRows={selectedRows}
      />

      <Video
        visible={showVideo}
        title={deviceName}
        onCancel={() => {
          setShowVideo(false)
          setVideoSource('')
        }}
        videoUrl={videoSource}
      />

      <Import
        visible={importVisible}
        form={importForm}
        onCancel={() => {
          setImportVisible(false)
          importForm.resetFields()
        }}
        importFinish={importFinish}
      />

      <ImportParameter
        visible={importParameterVisible}
        form={importParameterForm}
        onCancel={() => {
          setImportParameterVisible(false)
          importParameterForm.resetFields()
        }}
        importFinish={importParameterFinish}
      />
    </Main>
  )
}
export default DeviceMangement
