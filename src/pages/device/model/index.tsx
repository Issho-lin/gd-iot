/*
 * @Author: liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2023-11-17 17:08:16
 * @Description: 产品管理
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
import Detail from './detail'
import AddModal from './add'
import { Button, Form, message } from 'antd'
import DefineModal from './defineModel'
import { ModelApi, TagApi } from '@/api/device'
import { useTranslation } from 'react-i18next'
const Modal: React.FC = () => {
  const { t } = useTranslation('device')
  const tagParams = useMemo(() => {
    return {
      pageNum: 1,
      pageSize: 1000,
      tagType: 'PRODUCT',
      orders: 'create_time.desc',
    }
  }, [])

  // 获取列表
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

  //获取url上的productKey和did参数
  const productKeys = new URLSearchParams(window.location.search).get('productKey')
  const didFromUrl = new URLSearchParams(window.location.search).get('did')
  const isModelDevice = new URLSearchParams(window.location.search).get('isModelDevice')
  const queryClient = useQueryClient()

  // 详情
  const [showDetail, setShowDetail] = useState(false)
  const [id, setId] = useState<number | null>(null)
  const [productKey, setProductKey] = useState<string | null>(null)

  // 新增编辑
  const [showModal, setShowModal] = useState(false)
  const onAdd = () => {
    setShowModal(true)
    setId(null)
    setProductKey(null)
  }

  //复制
  const [srcProductKey, setSrcProductKey] = useState<string | null>(null)
  const [form] = Form.useForm()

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
  const { isFetching, data: productList } = useQuery(['productPage', params], async () => {
    const res = await ModelApi.getProductPage(params)
    if (productKeys) {
      //设备管理跳转过来的
      setProductKey(productKeys)
      setId(res.data?.data?.[0]?.id)
      setShowDetail(true)
    }
    return res.data
  })
  const fetchProductList = useCallback(() => {
    queryClient.fetchQuery(['productPage', params])
  }, [params, queryClient])
  useEffect(() => {
    //跳转过来的
    if (productKeys) {
      setSearchParams((p) => ({
        ...p,
        word: productKeys,
      }))
    }
  }, [productKeys])

  // 定义产品
  const [showDefineModal, setShowDefineModal] = useState(false)
  const [updataDetail, setUpdataDetail] = useState(false)
  const [defineForm] = Form.useForm()
  const onAddModelSuccess = useCallback(() => {
    if (!showDetail && showDefineModal) {
      setShowDefineModal(false)
      setProductKey(null)
    } else {
      setUpdataDetail(true)
      setTimeout(() => {
        setUpdataDetail(false)
      })
    }
    queryClient.fetchQuery(['productPage', params])
  }, [params, queryClient, showDefineModal, showDetail])

  // 创建或更新属性
  const { mutate: onAddOrUpdataProperty, isLoading: isModelLoading } = useMutation(
    ['addOrUpdatProperty'],
    async (param: ModelApi.AddOrUpdataPropertyParam) => {
      return await ModelApi.addOrUpdataProperty(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        onAddModelSuccess()
      },
    },
  )

  // 创建或更新服务
  const { mutate: onAddOrUpdataService, isLoading: isModelLoadings } = useMutation(
    ['addOrUpdatService'],
    async (param: ModelApi.AddOrUpdataServiceParam) => {
      return await ModelApi.addOrUpdataService(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        onAddModelSuccess()
      },
    },
  )

  // 创建或更新事件
  const { mutate: onAddOrUpdataEvent, isLoading: isModelLoadingss } = useMutation(
    ['addOrUpdatEvent'],
    async (param: ModelApi.AddOrUpdataEventParam) => {
      return await ModelApi.addOrUpdataEvent(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        onAddModelSuccess()
      },
    },
  )
  const onDefineFinish = (value: any) => {
    if (value.elementType === 'property') {
      delete value.elementType
      onAddOrUpdataProperty(value)
    }
    if (value.elementType === 'service') {
      delete value.elementType
      onAddOrUpdataService(value)
    }
    if (value.elementType === 'event') {
      delete value.elementType
      onAddOrUpdataEvent(value)
    }
  }

  //导入
  const [isImport, setIsImport] = useState(false)
  const onImportmodel = useCallback(() => {
    setShowModal(true)
    setIsImport(true)
  }, [])
  const importFinish = useCallback(() => {
    setShowModal(false)
    form.resetFields()
    setIsImport(false)
    setSrcProductKey(null)
    if (page.pageNum === 1) {
      queryClient.fetchQuery(['productPage', params])
    } else {
      setPage((p) => ({
        ...p,
        pageNum: 1,
      }))
    }
  }, [form, page.pageNum, params, queryClient])

  // 新增编辑复制接口
  const { mutate: onAddOrUpdataFinish, isLoading } = useMutation(
    ['addOrUpdateproductPage'],
    async (param: ModelApi.AddOrUpdataProductPageParam) => {
      if ('srcProductKey' in param && param.srcProductKey) {
        // 复制
        const res = await ModelApi.copyProductPage(param)
        return {
          code: res.code,
          type: 'copy',
        }
      }
      if ('id' in param && param.id) {
        // 编辑
        console.log(2222)
        const res = await ModelApi.updataProductPage(param)
        return {
          code: res.code,
          type: 'edit',
        }
      }
      const res = await ModelApi.addProductPage(param)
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
        setIsImport(false)
        setSrcProductKey(null)
        if (type === 'edit' || page.pageNum === 1) {
          queryClient.fetchQuery(['productPage', params])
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
    ['deleteProductPage'],
    async (param: { key: number }) => {
      return await ModelApi.deleteProductPage(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && productList?.data.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          queryClient.fetchQuery(['productPage', params])
        }
      },
    },
  )

  // 发布 取消发布
  const onHandleRelease = useCallback(
    async (param: ModelApi.AddOrUpdataProductPageParam, onSuccess?: () => void) => {
      const res: any = await ModelApi.updateProductStatus(param)
      if (res.code !== 200) {
        message.error(res.message)
        return
      } else {
        queryClient.fetchQuery(['productPage', params])
        onSuccess?.()
      }
    },
    [params, queryClient],
  )

  //下载产品
  const downloadModel = useCallback(async (productKeyByDown: any) => {
    if (!productKeyByDown) return
    const res: any = await ModelApi.exportProduct({
      productKey: productKeyByDown,
    })
    if (res.code !== 200) {
      return
    }
    const str = res?.data?.content
    // const url = `data:,${str}`
    const url = URL.createObjectURL(new Blob([str]))
    const a = document.createElement('a')
    a.href = url
    a.download = res?.data?.fileName
    a.rel = 'noopener'
    a.click()
  }, [])

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    console.log(type)
    if (type === 'detail') {
      setShowDetail(true)
      setId(record.id)
      setProductKey(record.productKey)
    }
    if (type === 'edit') {
      setShowModal(true)
      form.setFieldsValue({
        ...record,
        tagIds: record?.tags?.map((item: any) => item.tagId),
      })
      setId(record.id)
    }
    if (type === 'copy') {
      setShowModal(true)
      form.setFieldsValue({
        ...record,
        tagIds: record?.tags?.map((item: any) => item.tagId),
      })
      setId(record.id)
      setSrcProductKey(record.productKey)
    }
    if (type === 'delete') {
      onDelete({
        key: record.productKey,
      })
    }
    if (type === 'defineModel') {
      setProductKey(record.productKey)
      setShowDefineModal(true)
      setId(record.id)
    }
    if (type === 'release') {
      onHandleRelease({
        productKey: record.productKey,
        productStatus: record.productStatus === 'PUB' ? 'UNPUB' : 'PUB',
      })
    }
    if (type === 'download') {
      downloadModel(record.productKey)
    }
  }

  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['detail', 'edit', 'delete', 'release', 'defineModel', 'copy', 'download'],
    onClick: onAction,
    fixed: 'right',
    width: 150,
    render: {
      release: (record: any) => (
        <a>{record?.productStatus === 'UNPUB' ? t('$发布$') : t('$取消发布$')}</a>
      ),
    },
    disabled: (item, record: any) => {
      // 已发布 不能删除 定义产品
      return (
        (record?.productStatus === 'PUB' &&
          (item === 'delete' || item === 'defineModel' || item === 'edit')) ||
        (record?.productStatus !== 'PUB' && item === 'download')
      )
    },
    deleteTip: (record: any) => {
      return `${t('$确认删除$')}【${record.productName}】${t('$吗$')}`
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
            //清除url上的参数
            if (productKeys) {
              window.history?.replaceState({}, '', window.location.pathname)
              setSearchParams({
                ...v,
                word: '',
              })
            } else {
              setSearchParams(v)
              queryClient.fetchQuery(['productPage', params])
            }
          }}
          productKeys={productKeys}
          tagOption={tagOption}
        />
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
                onClick={onImportmodel}
                style={{
                  marginLeft: '16px',
                }}
              >
                {t('$导入产品$')}
              </Button>
            ),
          }}
        />
      </Title>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={productList?.data}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: productList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />
      <Detail
        visible={showDetail}
        id={id}
        onCancel={() => {
          setShowDetail(false)
          setId(null)
          setProductKey(null)
        }}
        onHandleRelease={onHandleRelease}
        productKey={productKey}
        onDefineFinish={onDefineFinish}
        updataDetail={updataDetail}
        confirmLoading={isModelLoading || isModelLoadings || isModelLoadingss}
        didFromUrl={didFromUrl}
        isModelDevice={isModelDevice}
        fetchProductList={fetchProductList}
      />

      <AddModal
        form={form}
        visible={showModal}
        onFinish={onAddOrUpdataFinish}
        onCancel={() => {
          setShowModal(false)
          setId(null)
          form.resetFields()
          setSrcProductKey(null)
          setIsImport(false)
        }}
        id={id}
        confirmLoading={isLoading}
        tagOption={tagOption}
        srcProductKey={srcProductKey}
        isImport={isImport}
        importFinish={importFinish}
      />

      <DefineModal
        form={defineForm}
        basicData={productList?.data.find((item) => item.id === id)}
        visible={showDefineModal}
        onFinish={onDefineFinish}
        onCancel={() => {
          setShowDefineModal(false)
          setProductKey(null)
          setId(null)
        }}
        productKey={productKey}
        confirmLoading={isModelLoading || isModelLoadings || isModelLoadingss}
      />
    </Main>
  )
}
export default Modal
