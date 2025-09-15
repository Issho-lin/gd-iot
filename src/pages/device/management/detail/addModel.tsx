/*
 * @Author: liuyue
 * @Date: 2023-05-18 14:36:39
 * @LastEditors: liuyue
 * @LastEditTime: 2023-06-01 15:25:23
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Modal } from 'antd'
import { Input } from 'antd'
import styles from './index.module.less'
import { Table } from '@components'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { DeviceApi } from '@/api/device'
import { useTranslation } from 'react-i18next'
const AddModal: React.FC<{
  visibility: boolean
  onCancel: () => void
  onFinish: () => void
  did: number
  deviceName: string
}> = ({ visibility, onCancel, onFinish, did, deviceName }) => {
  const { t } = useTranslation('device')
  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const [searchkey, setSearchkey] = useState('')
  const [queryParam, setQueryParam] = useState('')
  const params = useMemo(() => {
    return {
      ...page,
      queryParam,
      did,
    }
  }, [did, page, queryParam])

  //获取列表
  const { data: pageList } = useQuery(['getUnBindPage', params, visibility], async () => {
    if (!params.did || !visibility) {
      return {
        data: [],
        total: 0,
      }
    }
    const alarmRes: any = await DeviceApi.getUnBindPage(params)
    return alarmRes.data
  })
  const [childDidStr, setChildDidStr] = useState('')

  // 绑定子设备
  const bindParams = useMemo(() => {
    return {
      did,
      childDidStr,
      deviceName,
    }
  }, [childDidStr, deviceName, did])
  const { mutate: onBind, isLoading } = useMutation(
    ['onBindDevice'],
    async (param: DeviceApi.BindSubDeviceParam) => {
      return await DeviceApi.bindSubDevice(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code === 200) {
          onFinish?.()
          return
        }
      },
    },
  )
  const onBindFinish = useCallback(() => {
    if (!childDidStr) {
      onFinish?.()
      return
    }
    onBind(bindParams)
  }, [bindParams, childDidStr, onBind, onFinish])
  useEffect(() => {
    if (!visibility) {
      setChildDidStr('')
      setSearchkey('')
      setQueryParam('')
    }
  }, [visibility])
  return (
    <Modal
      open={visibility}
      onOk={onBindFinish}
      onCancel={onCancel}
      width={700}
      title={t('$添加子设备$')}
      bodyStyle={{
        padding: '40px 40px',
      }}
      confirmLoading={isLoading}
    >
      <div className={styles.search}>
        <Input.Search
          placeholder={t('$请输入设备名称/设备ID/系统ID$')}
          style={{
            width: 320,
          }}
          value={searchkey}
          onChange={(e) => setSearchkey(e.target.value)}
          onSearch={(v) => {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
            setQueryParam(v)
          }}
        />
      </div>
      <Table
        rowKey="did"
        columns={[
          {
            key: 'deviceName',
            title: t('$设备名称$'),
            ellipsis: true,
          },
          {
            key: 'deviceNumber',
            title: t('$设备ID$'),
            ellipsis: true,
          },
        ]}
        dataSource={pageList?.data || []}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: pageList?.total || 0,
        }}
        scroll={{
          y: 400,
        }}
        onPageChange={setPage}
        rowSelection={{
          type: 'checkbox',
          onChange: (selectedRowKeys, selectedRows) => {
            console.log(selectedRowKeys, selectedRows)
            setChildDidStr(selectedRowKeys.join(',')) // 选中的子设备did
          },
        }}
      />
    </Modal>
  )
}
export default AddModal
