/*
 * @Author: liuyue
 * @Date: 2023-05-15 15:07:45
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-20 09:28:46
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Col, Drawer, Dropdown, Form, Row, Select, Tabs } from 'antd'
import styles from './detail.module.less'
import { FuncButton, Icon, Table, TdWithCopy } from '@components'
import { _detailcolumns, basicInfo, connectMap, modelTypeOp } from './const'
import { useState, useCallback, useEffect } from 'react'
import { useColumn } from '@hooks'
import DefineModal from './defineModel'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ModelApi } from '@/api/device'
import dayjs from 'dayjs'
import { ProductNodeTypeMap, ProductStatusMap } from '@/constans/product'
import Device from './device'
import TslModal from './tsl'
import { DownOutlined } from '@ant-design/icons'
import App from './app'
import { useNavigate } from 'react-router-dom'
import DynamicParameter from './dynamicParameter'
import Import from './import'
import Topic from './topic'
import { useTranslation } from 'react-i18next'
const Detail: React.FC<{
  onCancel: () => void
  visible: boolean
  id?: any
  onHandleRelease: any
  productKey: string | null
  onDefineFinish: (v: any) => void
  updataDetail: boolean
  confirmLoading?: boolean
  didFromUrl?: string | null
  isModelDevice: any
  fetchProductList: () => void
}> = ({
  onCancel,
  visible,
  onHandleRelease,
  productKey,
  onDefineFinish,
  updataDetail,
  confirmLoading,
  didFromUrl,
  isModelDevice,
  fetchProductList,
}) => {
  const { t } = useTranslation('device')
  const { i18n } = useTranslation()
  const navigateTo = useNavigate()
  // 获取基本信息
  const { data: basicData } = useQuery(['basicData', productKey], async () => {
    if (productKey) {
      const res: any = await ModelApi.getProductDetail({
        key: productKey,
      })
      return res.data
    } else {
      return {}
    }
  })

  // 获取连接协议
  const { data: connectTypeOp } = useQuery(['connectTypeOp', basicData], async () => {
    if (basicData?.nodeType) {
      const res: any = await ModelApi.getDictItem({
        dictCode: connectMap[basicData?.nodeType],
      })
      return res.data.map((item: any) => ({
        label: i18n.language === 'zh_CN' ? item.name : item.enName,
        value: item.code,
      }))
    }
  })

  //密钥
  const [secretShow, setSecretShow] = useState(false)

  //tab切换
  const [tabKey, setTabKey] = useState('info')
  const onTabChange = useCallback((v: string) => {
    setTabKey(v)
  }, [])
  const [modelType, setModelType] = useState(null)
  const [modelTypeVal, setModelTypeVal] = useState(null)
  useEffect(() => {
    if (!visible) {
      setTabKey('info')
      setModelType(null)
      setSecretShow(false)
    }
  }, [visible])
  useEffect(() => {
    if (isModelDevice === 'true') {
      setTabKey('define')
    } else {
      setTabKey('info')
    }
  }, [isModelDevice])
  const queryClient = useQueryClient()
  // 列表
  const handlePageData = useCallback((data: any, type: string) => {
    console.log(data)
    return data.map((item: any) => {
      return {
        id: item?.id,
        name: item?.name,
        identifier: item?.identifier,
        desc: item?.desc,
        accessMode: item?.accessMode,
        dataType: item?.dataType?.type,
        dataSubType: item?.dataType?.subType,
        enableValidation: item?.dataType?.enableValidation,
        overflowPolicy: item?.dataType?.overflowPolicy,
        // propertySource: 'RULE',
        // ruleConfig: {
        //   aggregationFunction: 'INITIAL',
        //   ruleScript: '\nfunction recentProperty(Warning) {\n    return Warning\n}\n',
        //   triggerType: 'Warning',
        //   windowLength: 3,
        //   windowType: 'TIME',
        // },
        propertySource: item.propertySource,
        ruleConfig: item?.ruleConfig,
        dataSpecs:
          type === 'property'
            ? !!item?.dataType?.specs
              ? JSON.stringify(item?.dataType?.specs, null, 4)
              : '{}'
            : '--',
        //数据定义格式化
        type,
        //区分是属性还是事件还是服务

        //服务于编辑时回显的数据
        specs: item?.dataType?.specs,
        ext: item?.ext,
        callType: item?.callType,
        eventType: item?.eventType,
        inputExample: item?.inputExample,
        outputExample: item?.outputExample,
        inputData: item?.inputData || [],
        outputData: item?.outputData || [],
      }
    })
  }, [])
  const [profileId, setProfileId] = useState()

  // 获取列表
  const { isFetching, data: modelList } = useQuery(['modelPage', productKey], async () => {
    if (!productKey) {
      return []
    }
    const res: any = await ModelApi.getModelPage({
      productKey: productKey,
    })
    setProfileId(res.data?.profile?.profileId)
    return [
      ...handlePageData(res.data?.properties || [], 'property'),
      ...handlePageData(res.data?.events || [], 'event'),
      ...handlePageData(res.data?.services || [], 'service'),
    ]
  })

  // 新增编辑定义产品
  const [showModal, setShowModal] = useState(false)
  const [editData, setEditData] = useState(null)
  const [isView, setIsView] = useState(false)
  const [isCopy, setIsCopy] = useState(false)
  const onAdd = () => {
    setShowModal(true)
    setEditData(null)
    setIsView(false)
    setIsCopy(false)
  }
  const [form] = Form.useForm()

  //新增后触发更新
  useEffect(() => {
    if (updataDetail) {
      queryClient.fetchQuery(['modelPage', productKey])
      setShowModal(false)
      setEditData(null)
      setIsView(false)
      setIsCopy(false)
    }
  }, [updataDetail, queryClient, productKey])

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteProductPage'],
    async (param: { id: number }) => {
      return await ModelApi.deleteModelPage(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        queryClient.fetchQuery(['modelPage', productKey])
      },
    },
  )

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    console.log(type, record)
    if (type === 'view') {
      setShowModal(true)
      setEditData(record)
      setIsView(true)
      setIsCopy(false)
    }
    if (type === 'edit') {
      setShowModal(true)
      setEditData(record)
      setIsView(false)
      setIsCopy(false)
      return
    }
    if (type === 'copy') {
      setShowModal(true)
      setEditData(record)
      setIsView(false)
      setIsCopy(true)
      return
    }
    if (type === 'delete') {
      onDelete({
        id: record.id,
      })
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _detailcolumns,
    actions: basicData?.productStatus === 'UNPUB' ? ['view', 'edit', 'delete', 'copy'] : ['view'],
    onClick: onAction,
    fixed: 'right',
    width: basicData?.productStatus === 'UNPUB' ? 160 : 80,
  })
  const onRelease = useCallback(() => {
    onHandleRelease(
      {
        productKey: basicData?.productKey,
        productStatus: basicData?.productStatus === 'PUB' ? 'UNPUB' : 'PUB',
      },
      () => {
        queryClient.fetchQuery(['basicData', productKey])
      },
    )
  }, [onHandleRelease, basicData?.productKey, basicData?.productStatus, queryClient, productKey])

  //TSL
  const [showTslModal, setShowTslModal] = useState(false)
  const [historyId, setHistoryId] = useState<number | null>(null)
  const [isHistory, setIsHistory] = useState(false)
  const onModelTsl = useCallback(() => {
    setShowTslModal(true)
    setHistoryId(null)
    setIsHistory(false)
  }, [])

  //历史版本
  const onHistory = useCallback((v: number) => {
    setShowTslModal(true)
    setHistoryId(v)
    setIsHistory(true)
  }, [])

  // 获取版本号下拉
  const { data: items } = useQuery(['versionOption', productKey], async () => {
    if (!productKey) {
      return []
    }
    const res: any = await ModelApi.getThingVersion({
      productKey: productKey,
    })
    const op =
      !res?.data && res?.data?.length === 0
        ? []
        : res.data.map((item: any, index: any) => ({
            label: (
              <div onClick={() => onHistory(item.id)}>
                {t('$版本号$')}
                {':'}
                {item.version}
              </div>
            ),
            key: index,
          }))
    return op
  })

  // 获取TSL
  const { data: TslData } = useQuery(['tslData', productKey], async () => {
    if (!productKey) {
      return []
    }
    const res: any = await ModelApi.getModelPage({
      productKey: productKey,
    })
    return res.data || ''
  })

  //导出物模型
  const exportModel = useCallback(async () => {
    if (!productKey) return
    const res: any = await ModelApi.exportProduct({
      productKey: productKey,
    })
    if (res.code !== 200) {
      return
    }
    const str = res?.data?.content
    const url = URL.createObjectURL(new Blob([str]))
    const a = document.createElement('a')
    a.href = url
    a.download = res?.data?.fileName
    a.rel = 'noopener'
    a.click()
  }, [productKey])

  //导入
  const [importVisible, setImportVisible] = useState(false)
  const [importForm] = Form.useForm()
  const onImport = useCallback(() => {
    setImportVisible(true)
  }, [])
  const importFinish = useCallback(() => {
    queryClient.fetchQuery(['modelPage', productKey])
  }, [productKey, queryClient])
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
          onClick={() => {
            if (didFromUrl && isModelDevice === 'false') {
              navigateTo(`/device/management?did=${didFromUrl}&isModelDevice=false`)
            } else {
              onCancel()
            }
          }}
          style={{
            cursor: 'pointer',
          }}
        >
          <Icon name="back" size={20} /> &nbsp;{basicData?.productName}
        </div>
      }
    >
      <div className={styles.top}>
        <div className={styles.content}>
          <div className={styles.name}>{basicData?.productName || '--'}</div>
          <div className={styles.info}>
            <div className={styles.item}>
              <div className={styles.label}>{t('$产品编码：$')}</div>
              <div className={styles.value}>
                <TdWithCopy padding={0}>{basicData?.productKey || '--'}</TdWithCopy>
              </div>
            </div>
            <div className={styles.item}>
              <div className={styles.label}>{t('$产品秘钥：$')}</div>
              <div className={styles.value}>
                <TdWithCopy padding={0}>
                  {secretShow
                    ? basicData?.productSecret || '--'
                    : //把秘钥的值替换成*号
                      basicData?.productSecret?.replace(/./g, '*') || '--'}
                </TdWithCopy>
              </div>
              {!secretShow && (
                <Icon
                  name="showEye"
                  size={13}
                  color="#579cf9"
                  onClick={() => setSecretShow(true)}
                />
              )}
              {secretShow && (
                <Icon
                  name="hideEye"
                  size={14}
                  color="#579cf9"
                  onClick={() => setSecretShow(false)}
                />
              )}
            </div>
            <div className={styles.item}>
              <div className={styles.label}>{t('$关联设备数：$')}</div>
              <div className={styles.value}>
                <TdWithCopy padding={0}>{basicData?.deviceCount}</TdWithCopy>
              </div>
            </div>
          </div>
        </div>
        <Button type="primary" className={styles.btn} onClick={onRelease}>
          {basicData?.productStatus === 'UNPUB' ? t('$发布$') : t('$取消发布$')}
        </Button>
      </div>
      <div className={styles.tabs}>
        <Tabs onChange={onTabChange} activeKey={tabKey}>
          <Tabs.TabPane tab={t('$产品信息$')} key={'info'}>
            <Row>
              {basicInfo.map((item) => {
                return (
                  <Col span={12} key={item.label}>
                    <div className={styles.item} key={item.label}>
                      <div className={styles.label}>{item.label}：</div>
                      <div className={styles.value}>
                        {item.value === 'createTime' ? (
                          <TdWithCopy padding={0}>
                            {dayjs(basicData?.createTime).format('YYYY-MM-DD HH:mm:ss') || '--'}
                          </TdWithCopy>
                        ) : item.value === 'updateTime' ? (
                          <TdWithCopy padding={0}>
                            {dayjs(basicData?.updateTime).format('YYYY-MM-DD HH:mm:ss') || '--'}
                          </TdWithCopy>
                        ) : item.value === 'nodeType' ? (
                          <TdWithCopy padding={0}>
                            {ProductNodeTypeMap.get(basicData?.nodeType) ?? '--'}
                          </TdWithCopy>
                        ) : item.value === 'productStatus' ? (
                          <TdWithCopy padding={0}>
                            {ProductStatusMap.get(basicData?.productStatus) ?? '--'}
                          </TdWithCopy>
                        ) : item.value === 'productDataReportPeriod' ? (
                          <TdWithCopy padding={0}>
                            {basicData?.productDataReportPeriod
                              ? basicData?.productDataReportPeriod + t('$秒$')
                              : '--'}
                          </TdWithCopy>
                        ) : item.value === 'productConnectType' ? (
                          <TdWithCopy padding={0}>
                            {basicData?.productConnectType === 'Other'
                              ? basicData?.productConnectTypeCustom
                              : connectTypeOp?.find(
                                  (i: any) => i.value === basicData?.productConnectType,
                                )?.label || '--'}
                          </TdWithCopy>
                        ) : item.value === 'tags' ? (
                          <TdWithCopy padding={0}>
                            {basicData?.[item.value]
                              ?.map((v: { tagName: any }) => {
                                return v.tagName
                              })
                              ?.join(',') || '--'}
                          </TdWithCopy>
                        ) : (
                          <TdWithCopy padding={0}>{basicData?.[item.value] || '--'}</TdWithCopy>
                        )}
                      </div>
                    </div>
                  </Col>
                )
              })}
            </Row>
          </Tabs.TabPane>
          <Tabs.TabPane tab={t('$功能定义$')} key={'list'}>
            <div className={styles.search}>
              <Select
                options={modelTypeOp}
                value={modelTypeVal}
                placeholder={t('$请选择物模型类型$')}
                onChange={(v) => setModelTypeVal(v)}
                style={{
                  width: 195,
                }}
                allowClear
                showSearch
                optionFilterProp="label"
              />
              <Button
                type="primary"
                onClick={() => {
                  setModelType(modelTypeVal)
                }}
              >
                {t('$搜索$')}
              </Button>
              <Button
                htmlType="reset"
                type="primary"
                onClick={() => {
                  setModelTypeVal(null)
                  setModelType(null)
                }}
              >
                {t('$重置$')}
              </Button>
              <FuncButton
                code={
                  basicData?.productStatus === 'UNPUB'
                    ? ['defineModel', 'modeltsl']
                    : ['modeltsl', 'exportModel']
                }
                render={{
                  defineModel: (
                    <Button type="primary" onClick={onAdd}>
                      {t('$定义物模型$')}
                    </Button>
                  ),
                  modeltsl: (
                    <Button type="primary" onClick={onModelTsl}>
                      {t('$物模型TSL$')}
                    </Button>
                  ),
                  exportModel: (
                    <Button type="primary" onClick={exportModel}>
                      {t('$导出$')}
                    </Button>
                  ),
                }}
              />
              {basicData?.productStatus === 'UNPUB' && (
                <FuncButton
                  code={['import']}
                  render={{
                    import: (
                      <Button type="primary" onClick={onImport}>
                        {t('$批量导入属性$')}
                      </Button>
                    ),
                  }}
                />
              )}

              {items?.length !== 0 && visible && (
                <FuncButton
                  code={['historicalVersion']}
                  render={{
                    historicalVersion: (
                      <Dropdown
                        menu={{
                          items,
                        }}
                        overlayClassName="button-series-overlay"
                        placement="bottomCenter"
                      >
                        <Button type="primary">
                          {t('$查看历史版本$')}
                          <DownOutlined />
                        </Button>
                      </Dropdown>
                    ),
                  }}
                />
              )}
            </div>
            <Table
              rowKey="id"
              columns={columns}
              dataSource={
                (modelType ? modelList?.filter((item) => item.type === modelType) : modelList) || []
              }
              pagination={false}
              loading={isFetching}
              // scroll={{ y: 356 }}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab={t('$产品设备管理$')} key={'define'}>
            <Device productKey={basicData?.productKey} fetchProductList={fetchProductList} />
          </Tabs.TabPane>
          <Tabs.TabPane tab={t('$产品订阅管理$')} key={'app'}>
            <App productKey={basicData?.productKey} productStatus={basicData?.productStatus} />
          </Tabs.TabPane>
          <Tabs.TabPane tab={t('$动参配置$')} key={'dynamicParameter'}>
            <DynamicParameter
              productKey={basicData?.productKey}
              fetchProductList={fetchProductList}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab={t('$自定义topic$')} key={'topic'}>
            <Topic productKey={basicData?.productKey} />
          </Tabs.TabPane>
        </Tabs>
      </div>

      <DefineModal
        form={form}
        visible={showModal}
        onFinish={onDefineFinish}
        onCancel={() => {
          setShowModal(false)
          setEditData(null)
          setIsView(false)
          setIsCopy(false)
        }}
        editData={editData}
        isView={isView}
        isCopy={isCopy}
        productKey={productKey}
        confirmLoading={confirmLoading}
        basicData={basicData}
      />

      <TslModal
        visible={showTslModal}
        onCancel={() => setShowTslModal(false)}
        TslData={TslData}
        isHistory={isHistory}
        id={historyId}
        productStatus={basicData?.productStatus}
        exportModel={exportModel}
      />

      <Import
        visible={importVisible}
        form={importForm}
        onCancel={() => {
          setImportVisible(false)
          importForm.resetFields()
        }}
        importFinish={importFinish}
        // @ts-ignore
        profileId={profileId}
        productKey={productKey}
      />
    </Drawer>
  )
}
export default Detail
