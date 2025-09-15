/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-25 15:22:38
 * @Description: 产品管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { useState, useMemo } from 'react'
import { FuncButton, Table, Title } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { _columns } from './const'
import AddModal from './add'
import { Form } from 'antd'
import VerifyModal from './verifyModal'
import BatchUpgrade from './batchUpgrade'
import { OtaApi } from '@/api/monitoring'
import Detail from './detail'
import { useTranslation } from 'react-i18next'
const Modal: React.FC = () => {
  const { t } = useTranslation('monitoring')
  const queryClient = useQueryClient()

  // 新增编辑
  const [showModal, setShowModal] = useState(false)
  const [id, setId] = useState<any>()
  const onAdd = () => {
    setShowModal(true)
    setId(undefined)
  }
  const [form] = Form.useForm()

  // 验证
  const [showVerifyModal, setShowVerifyModal] = useState(false)
  const [verifyForm] = Form.useForm()
  const [productKey, setProductKey] = useState()

  // 批量升级
  const [showBatchModal, setShowBatchModal] = useState(false)
  const [version, setVersion] = useState<any>()
  const [batchForm] = Form.useForm()

  // 详情
  const [showDetail, setShowDetail] = useState(false)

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
  const { isFetching, data: otaList } = useQuery(['otaPage', params], async () => {
    const res: any = await OtaApi.getOtaPackagePage(params)
    return res.data
  })

  // 新增编辑接口
  const { mutate: onAddOrUpdataFinish, isLoading } = useMutation(
    ['addOrUpdateOtaPage'],
    async (param: any) => {
      if ('id' in param && param.id) {
        // 编辑
        const res = await OtaApi.updataOtaPack({
          id: param?.id,
          name: param?.name,
          pkgDesc: param?.pkgDesc,
        })
        return {
          code: res.code,
          type: 'edit',
        }
      }
      const res = await OtaApi.addOtaPack(param)
      return {
        code: res.code,
        type: 'add',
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
          queryClient.fetchQuery(['otaPage', params])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteOtaPage'],
    async (param: { id: number }) => {
      const res = await OtaApi.deleteOtaPack(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && otaList?.records.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          queryClient.fetchQuery(['otaPage', params])
        }
      },
    },
  )

  // 验证接口
  const { mutate: onAddOrUpdataVerifyFinish, isLoading: isVerifyLoading } = useMutation(
    ['addOrUpdateVerifyPage'],
    async (param: any) => {
      const res = await OtaApi.verifyOtaPackage(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        setShowVerifyModal(false)
        verifyForm.resetFields()
        queryClient.fetchQuery(['otaPage', params])
      },
    },
  )

  // 批量升级
  const { mutate: onAddOrUpdataBatchFinish, isLoading: isBatchLoading } = useMutation(
    ['addOrUpdateVerifyPage'],
    async (param: any) => {
      console.log(param, 'param')
      const res = await OtaApi.batchUpgradePack(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        setShowBatchModal(false)
        batchForm.resetFields()
        queryClient.fetchQuery(['otaPage', params])
      },
    },
  )

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    if (type === 'edit') {
      setShowModal(true)
      form.setFieldsValue({
        ...record,
      })
      setId(record.id)
    }
    if (type === 'delete') {
      onDelete({
        id: record.id,
      })
    }
    if (type === 'verify') {
      setShowVerifyModal(true)
      setId(record.id)
      setProductKey(record.productKey)
      setVersion(record.version)
    }
    if (type === 'batchUpgrade') {
      setShowBatchModal(true)
      batchForm.setFieldsValue({
        ...record,
      })
      setId(record.id)
      setProductKey(record.productKey)
      setVersion(record.version)
    }
    if (type === 'view') {
      setShowDetail(true)
      setId(record.id)
    }
  }

  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['edit', 'delete', 'verify', 'batchUpgrade', 'view'],
    onClick: onAction,
    fixed: 'right',
    width: 170,
    deleteTip: () => {
      return t('$确认删除此升级包吗？$')
    },
    disabled: (item, record: any) => {
      return (
        (['NO_NEED', 'IN_VERIFICATION', 'PASS']?.includes(record.verifyStatus) &&
          item === 'verify') ||
        (['WAITING', 'IN_VERIFICATION', 'FAILED', 'TIMEOUT']?.includes(record.verifyStatus) &&
          item === 'batchUpgrade')
      )
    },
  })
  return (
    <Main>
      <Title>
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
            setSearchParams(v)
            queryClient.fetchQuery(['otaPage', params])
          }}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={otaList?.records}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: otaList?.total,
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
          setId(undefined)
          setProductKey(undefined)
          form.resetFields()
        }}
        id={id}
        confirmLoading={isLoading}
      />

      <VerifyModal
        form={verifyForm}
        visible={showVerifyModal}
        onFinish={onAddOrUpdataVerifyFinish}
        onCancel={() => {
          setShowVerifyModal(false)
          setId(undefined)
          setProductKey(undefined)
          verifyForm.resetFields()
          setVersion(undefined)
        }}
        id={id}
        confirmLoading={isVerifyLoading}
        productKey={productKey}
        newVersion={version}
      />

      <BatchUpgrade
        form={batchForm}
        visible={showBatchModal}
        onFinish={onAddOrUpdataBatchFinish}
        onCancel={() => {
          setShowBatchModal(false)
          setId(undefined)
          batchForm.resetFields()
          setVersion(undefined)
        }}
        id={id}
        confirmLoading={isBatchLoading}
        productKey={productKey}
        version={version}
      />

      <Detail
        visible={showDetail}
        id={id}
        onCancel={() => {
          setShowDetail(false)
          setId(null)
          queryClient.fetchQuery(['otaPage', params])
        }}
      />
    </Main>
  )
}
export default Modal
