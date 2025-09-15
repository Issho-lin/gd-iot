/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-07-09 17:39:12
 * @Description: 物模型管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useMemo, useCallback, useEffect } from 'react'
import { Icon, Table } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { useDeviceColumns } from './const'
import { Form, Input, Tooltip, Modal, message, Button } from 'antd'
import { AdapterApi } from '@/api/devlop'
import { useTranslation } from 'react-i18next'
const Device: React.FC<{
  activeKey: string
}> = ({ activeKey }) => {
  const { t } = useTranslation('develop')
  const queryClient = useQueryClient()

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
      orders: 'create_time.desc',
    }
  }, [page, searchParams])

  // 获取列表
  const [deviceShowList, setDeviceShowList] = useState([])
  const { isFetching, data: deviceList } = useQuery(['adapterDevicePage', params], async () => {
    const res: any = await AdapterApi.getDevicePage(params)
    const list = res?.data?.records?.map((item: any) => {
      return {
        ...item,
        secretShow: false,
      }
    })

    return {
      records: list || [],
      total: res.data?.total,
    }
  })

  useEffect(() => {
    setDeviceShowList(deviceList?.records || [])
  }, [deviceList])

  useEffect(() => {
    queryClient.fetchQuery(['adapterDevicePage', params])
  }, [activeKey, params, queryClient])

  //动态配置
  const [form] = Form.useForm()
  const [showDynamicConf, setShowDynamicConf] = useState(false)
  const [id, setId] = useState<any>(undefined)
  const [iSView, setIsView] = useState(false)
  const onDynamicConfCancel = useCallback(() => {
    setShowDynamicConf(false)
    setId(undefined)
    form.resetFields()
  }, [form])
  const { mutate: onUpdateFinish } = useMutation(
    ['updatDevicePage'],
    async (param: AdapterApi.updateDeviceSubscribe) => {
      const res: any = await AdapterApi.updateDevice(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        setShowDynamicConf(false)
        form.resetFields()
        queryClient.fetchQuery(['adapterDevicePage', params])
      },
    },
  )
  const isJSON = useCallback((str: any) => {
    try {
      const toObj = JSON.parse(str) // json字符串转对象
      //判断条件 1. 排除null可能性 2. 确保数据是对象或数组
      if (toObj && typeof toObj === 'object') {
        return true
      }
    } catch {}
    return false
  }, [])
  const onFormFinish = (value: any) => {
    console.log(value, id)
    const str = value.dynamicParams
    //判断str是否是json格式字符串
    if (str) {
      if (isJSON(str)) {
        //转为json
        onUpdateFinish({
          id,
          dynamicParams: JSON.parse(value.dynamicParams),
        })
      } else {
        message.error(t('$自定义配置必须是json格式字符串$'))
        return
      }
    }
  }

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    if (type === 'dynamicConfiguration') {
      console.log(type)
      setShowDynamicConf(true)
      setId(record.id)
      //setIsView(!!(record?.isAdapter !== false && record.adapterStatus !== 'STOP'))
      setIsView(true)
      form.setFieldsValue({
        dynamicParams: JSON.stringify(record.dynamicParams || {}, null, 4),
      })
    }
    if (type === 'enable') {
      Modal.confirm({
        title: t('$提示$'),
        content: `${record.adapterStatus === 'STOP' ? t('$确认启用$') : t('$确认停用$')}？`,
        onOk: async () => {
          if (record.adapterStatus === 'STOP') {
            //启动
            const res: any = await AdapterApi.startAdapter({
              productKey: record.productKey,
              deviceNumber: record.deviceNumber,
            })
            if (res?.code === 200) {
              message.success(res?.message)
              queryClient.fetchQuery(['adapterDevicePage', params])
            }
          } else {
            //停用
            const res: any = await AdapterApi.stopAdapter({
              productKey: record.productKey,
              deviceNumber: record.deviceNumber,
            })
            if (res?.code === 200) {
              message.success(res?.message)
              queryClient.fetchQuery(['adapterDevicePage', params])
            }
          }
        },
      })
    }
  }

  // 获取适配器类型列表
  const { data: adapterTypeList } = useQuery(['adapterTypeList'], async () => {
    const res: any = await AdapterApi.getAllAdapterType()
    return (
      res.data?.map((item: any) => ({
        label: item.desc,
        value: item.type,
      })) || []
    )
  })
  const onShowSecret = useCallback(
    (record: any) => {
      const list = deviceList?.records?.map((item: any) => {
        return {
          ...item,
          secretShow: record.id === item.id ? !record.secretShow : item.secretShow,
        }
      })
      setDeviceShowList(list)
    },
    [deviceList?.records],
  )

  // 表格操作栏配置
  const [columns] = useColumn({
    columns: useDeviceColumns(adapterTypeList, onShowSecret),
    actions: ['dynamicConfiguration', 'enable'],
    onClick: onAction,
    fixed: 'right',
    width: 140,
    render: {
      enable: (record: any) =>
        record?.isAdapter === false ? null : record?.adapterStatus === 'STOP' ? (
          <a>{t('$启用$')}</a>
        ) : (
          <a>{t('$停用$')}</a>
        ),
      dynamicConfiguration: (record: any) => (
        // record?.isAdapter === false || record?.adapterStatus === 'STOP' ? (
        //   <a>动参配置</a>
        // ) : (
        //   <a>查看</a>
        // ),
        <a>{t('$查看$')}</a>
      ),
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
            queryClient.fetchQuery(['adapterDevicePage', params])
          }}
          activeKey={activeKey}
          adapterTypeList={adapterTypeList}
        />
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={deviceShowList}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: deviceList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />

      <Modal
        open={showDynamicConf}
        onOk={() => form.submit()}
        onCancel={onDynamicConfCancel}
        title={t('$动参配置$')}
        footer={
          iSView ? (
            <Button key="back" onClick={onDynamicConfCancel}>
              {t('$关闭$')}
            </Button>
          ) : (
            <div>
              <Button className="ant-btn ant-btn-primary" onClick={onDynamicConfCancel}>
                {t('$取消$')}
              </Button>
              <Button className="ant-btn ant-btn-primary" onClick={() => form.submit()}>
                {t('$确定$')}
              </Button>
            </div>
          )
        }
      >
        <Form form={form} onFinish={onFormFinish} layout="vertical">
          <Form.Item
            name="dynamicParams"
            label={
              <div>
                <span
                  style={{
                    marginRight: '6px',
                  }}
                >
                  {t('$自定义配置$')}
                </span>
                <Tooltip placement="top" title={t('$JSON格式，长度限制1024字符$')} color={'#fff'}>
                  <div
                    style={{
                      display: 'inline-block',
                      cursor: 'pointer',
                    }}
                  >
                    <Icon size={16} name={'wenhao'} color={'#5A5A68'} />
                  </div>
                </Tooltip>
              </div>
            }
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input.TextArea
              placeholder={t('$请输入自定义配置( JSON格式，长度限制1024字符 )$')}
              maxLength={1024}
              rows={16}
              showCount
              disabled={iSView}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
export default Device
