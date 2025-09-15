/*
 * @Author: linqibin
 * @Date: 2023-06-16 08:44:26
 * @LastEditors: liuyue
 * @LastEditTime: 2024-07-09 17:44:30
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { Table } from '@/components'
import { Modal, Col, Empty, Input, Row, message, Select } from 'antd'
import styles from './associate.module.less'
import { useCallback, useEffect, useState } from 'react'
import { detailMap } from './const'
import { useColumn } from '@hooks'
import { useMutation, useQuery } from '@tanstack/react-query'
import { DeviceApi, ModelApi, TagApi } from '@/api/device'
import useProject from '@/hooks/useProject'
import ModelSelect from '@/components/select/model'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  onSubmit?: () => void
  columns: any
  tagType: string
  tagId?: any
}
const Associate: React.FC<IP> = ({ visible, onCancel, onSubmit, columns, tagType, tagId }) => {
  const { t } = useTranslation('device')
  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([])
  const [selectedRows, setSelectedRows] = useState<any[]>([])
  const [searchVal, setSearchVal] = useState<string>()
  const [searchKey, setSearchKey] = useState<string>('')
  const [projectCode, setProjectCode] = useState<string>()
  const [productKey, setProductKey] = useState<string>()
  useEffect(() => {
    if (!visible) {
      setSelectedRowKeys([])
      setSelectedRows([])
      setSearchVal('')
      setSearchKey('')
    }
  }, [visible])

  // 获取列表
  const { data: originData } = useQuery(
    ['associatePage', searchKey, page, visible, projectCode, productKey],
    async () => {
      if (!visible) {
        return {
          records: [],
          total: 0,
        }
      }
      if (tagType === 'PRODUCT') {
        const res: any = await ModelApi.getProductPage({
          word: searchKey,
          ...page,
          orders: 'create_time.desc',
        })
        return res.data
      }
      if (tagType === 'DEVICE') {
        const res: any = await DeviceApi.getDevicePage({
          queryParam: searchKey,
          ...page,
          projectCode: projectCode,
          productKey: productKey,
          orders: 'create_time.desc',
        })
        return {
          total: res.data?.total,
          records: res.data?.records?.map((item: any) => ({
            ...item,
            id: parseInt(item.did, 10),
          })),
        }
      }
    },
  )

  // 绑定
  const { mutate: onBindTag } = useMutation(
    ['bindTag'],
    async (param: { tagId: number; refIds: string[] }) => {
      const res: any = await TagApi.bindTag(param)
      return {
        code: res.code,
        overLimitRefIds: res.data?.overLimitRefIds,
      }
    },
    {
      onSuccess: ({ code, overLimitRefIds }) => {
        if (code !== 200) {
          return
        }
        if (overLimitRefIds.length > 0) {
          let name = ''
          if (tagType === 'PRODUCT') {
            name = selectedRows
              .filter((item) => overLimitRefIds.includes(item.productKey))
              .map((item) => item.productName)
              .join(',')
          }
          if (tagType === 'DEVICE') {
            name = selectedRows
              .filter((item) => overLimitRefIds.includes(item.did))
              .map((item) => item.deviceName)
              .join(',')
          }
          message.warning(`${name}超出10个绑定个数限制`)
        }
        onSubmit?.()
      },
    },
  )
  const onOk = () => {
    let params: any = {}
    if (tagType === 'PRODUCT') {
      params = {
        tagId,
        refIds: selectedRows.map((item) => item.productKey),
      }
    }
    if (tagType === 'DEVICE') {
      params = {
        tagId,
        refIds: selectedRows.map((item) => item.did),
      }
    }
    onBindTag(params)
  }
  const onRowSelect = useCallback(
    (
      row: {
        id: number
      },
      selected: any,
    ) => {
      if (selected) {
        setSelectedRowKeys((keys) => [...keys, row.id])
        setSelectedRows((rows) => [...rows, row])
      } else {
        setSelectedRowKeys((keys) => {
          return keys.filter((k) => k !== row.id)
        })
        setSelectedRows((rows) => {
          return rows.filter((r) => r.id !== row.id)
        })
      }
    },
    [],
  )
  const onSelectAll = useCallback((selected: any, selectedRow: any) => {
    if (selected) {
      const ary = selectedRow.filter((item: any) => !!item && !!item.id)
      setSelectedRowKeys((p) => [...new Set([...p, ...ary?.map((items: any) => items?.id)])])
      setSelectedRows((p) => [...new Set([...p, ...ary])])
    } else {
      setSelectedRows([])
      setSelectedRowKeys([])
    }
  }, [])
  const onGetCheckboxProps = useCallback(
    (record: { tags: any[] }) => ({
      disabled: record.tags
        .map((item) => {
          return item.tagId
        })
        .includes(tagId),
    }),
    [tagId],
  )

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    console.log(type)
    if (type === 'delete') {
      setSelectedRowKeys((keys) => {
        return keys.filter((k) => k !== record.id)
      })
      setSelectedRows((rows) => {
        return rows.filter((r) => r.id !== record.id)
      })
    }
  }
  // 表格操作栏配置
  const [column] = useColumn({
    columns: columns,
    actions: ['delete'],
    onClick: onAction,
    fixed: 'right',
    width: 80,
  })
  const { data: projectList } = useProject(['projectList'])
  return (
    <Modal
      visible={visible}
      onCancel={onCancel}
      width={1200}
      title={tagType === 'PRODUCT' ? t('$关联产品$') : t('$关联设备$')}
      onOk={onOk}
    >
      <div className={styles.main}>
        <Row className={styles.box}>
          <Col span={12}>
            <Input.Search
              value={searchVal}
              onSearch={(v) => setSearchKey(v)}
              onChange={(e) => setSearchVal(e.target.value)}
              style={{
                width: 'calc(100% - 40px)',
                margin: '20px 20px 0',
              }}
              placeholder={detailMap.input?.[tagType]}
            />
            {tagType === 'DEVICE' && (
              <div
                style={{
                  width: '100%',
                  paddingLeft: '20px',
                  paddingRight: '20px',
                  marginTop: '6px',
                }}
              >
                <Select
                  placeholder={t('$请选择项目$')}
                  fieldNames={{
                    value: 'extra',
                  }}
                  options={projectList}
                  style={{
                    width: 'calc(50% - 6px)',
                    marginRight: '6px',
                  }}
                  value={projectCode}
                  onChange={(v: string) => setProjectCode(v)}
                  allowClear
                  showSearch
                  optionFilterProp="label"
                />
                <ModelSelect
                  width={'50%'}
                  onChange={(v: string) => setProductKey(v)}
                  value={productKey}
                />
              </div>
            )}
            <div className={styles['check-body']}>
              {originData?.records?.length ? (
                <Table
                  rowKey={'id'}
                  columns={columns}
                  dataSource={originData?.records}
                  pagination={{
                    current: page.pageNum,
                    pageSize: page.pageSize,
                    total: originData?.total,
                  }}
                  onPageChange={setPage}
                  rowSelection={{
                    type: 'checkbox',
                    onSelect: onRowSelect,
                    selectedRowKeys,
                    onSelectAll: onSelectAll,
                    getCheckboxProps: onGetCheckboxProps,
                  }}
                  scroll={{
                    y: 300,
                  }}
                />
              ) : (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  style={{
                    margin: '40px auto',
                  }}
                />
              )}
            </div>
          </Col>
          <Col span={12}>
            <div className={styles['checked-body']}>
              {selectedRows?.length ? (
                <Table
                  rowKey="id"
                  columns={column}
                  dataSource={selectedRows}
                  pagination={false}
                  scroll={{
                    y: 400,
                  }}
                />
              ) : (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  style={{
                    margin: '40px auto',
                  }}
                />
              )}
            </div>
          </Col>
        </Row>
      </div>
    </Modal>
  )
}
export default Associate
