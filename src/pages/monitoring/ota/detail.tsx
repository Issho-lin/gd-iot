/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2024-01-03 17:39:49
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Col, Drawer, Row, Tabs } from 'antd'
import styles from './detail.module.less'
import { Icon, Table, TdWithCopy } from '@components'
import {
  _detailBatchcolumns,
  _detailDevicecolumns,
  basicInfo,
  packageInfo,
  pkgTypeOp,
} from './const'
import { useState, useCallback, useEffect, useMemo } from 'react'
import { useColumn } from '@hooks'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { OtaApi } from '@/api/monitoring'
import SearchForm from './deviceSearch'
import BacthDetail from './bacthDetail'
import modal from 'antd/es/modal'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
const Detail: React.FC<{
  onCancel: () => void
  visible: boolean
  id?: any
  confirmLoading?: boolean
}> = ({ onCancel, visible, id }) => {
  const { t } = useTranslation('monitoring')
  // 获取详情信息
  const { data: basicData } = useQuery(['otaDetailInfo', id, visible], async () => {
    if (!visible) {
      return {}
    }
    const res: any = await OtaApi.getOtaPackageDetail({
      id,
    })
    return res.data
  })

  //设备列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const [searchParams, setSearchParams] = useState({})
  const params = useMemo(() => {
    return {
      ...page,
      ...searchParams,
      pkgId: id,
      orders: 'create_time.desc',
    }
  }, [id, page, searchParams])
  const queryClient = useQueryClient()
  const { data: deviceList } = useQuery(['deviceList', params], async () => {
    if (!id) {
      return {
        total: 0,
        records: [],
      }
    }
    const res: any = await OtaApi.getOtaPlanDevicePage(params)
    return res.data
  })
  const onAction = (type: string, record: any) => {
    if (type === 'cancelUpgrade') {
      modal.confirm({
        title: t('$是否确认取消升级？$'),
        onOk: async () => {
          const res = await OtaApi.cancelUpgrade({
            id: record.id,
          })
          if (res.code === 200) {
            queryClient.fetchQuery(['deviceList', params])
          }
        },
      })
    }
    if (type === 'reUpgrade') {
      modal.confirm({
        title: t('$是否确认再次升级$'),
        onOk: async () => {
          const res = await OtaApi.reUpgrade({
            id: record.id,
          })
          if (res.code === 200) {
            queryClient.fetchQuery(['deviceList', params])
          }
        },
      })
    }
  }
  const [columns] = useColumn({
    columns: _detailDevicecolumns,
    actions: ['cancelUpgrade', 'reUpgrade'],
    onClick: onAction,
    fixed: 'right',
    width: 120,
    render: {
      cancelUpgrade: (record: any) =>
        ['WAITING_PUSH', 'PUSHED', 'UPGRADING'].includes(record?.status) ? (
          <a>{t('$取消升级$')}</a>
        ) : null,
      reUpgrade: (record: any) => (record?.status === 'FAILED' ? <a>{t('$重新升级$')}</a> : null),
    },
  })

  //批次管理
  const [batchPage, setbatchPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const batchParams = useMemo(() => {
    return {
      ...page,
      pkgId: id,
      orders: 'create_time.desc',
    }
  }, [id, page])
  const { data: batchList } = useQuery(['batchList', batchParams], async () => {
    if (!id) {
      return {
        total: 0,
        records: [],
      }
    }
    const res: any = await OtaApi.getOtaPlanPage(params)
    return res.data
  })

  // 详情
  const [showDetail, setShowDetail] = useState(false)
  const [planId, setPlanId] = useState<any>()
  const [planStatus, setPlanStatus] = useState<any>()
  const onBatchAction = (type: string, record: any) => {
    if (type === 'view') {
      setShowDetail(true)
      setPlanId(record.planId)
      setPlanStatus(record.planStatus)
    }
    if (type === 'cancelUpgrade') {
      modal.confirm({
        title: t('$确认要取消批次升级吗$'),
        onOk: async () => {
          const res = await OtaApi.cancelOtaPlanDetail({
            planId: record.planId,
          })
          if (res.code === 200) {
            queryClient.fetchQuery(['batchList', batchParams])
          }
        },
      })
    }
  }
  const [batchColumns] = useColumn({
    columns: _detailBatchcolumns,
    actions: ['view', 'cancelUpgrade'],
    onClick: onBatchAction,
    fixed: 'right',
    width: 140,
    render: {
      cancelUpgrade: (record: any) =>
        ['WAITING', 'UPGRADING'].includes(record?.planStatus) ? <a>{t('$取消升级$')}</a> : null,
    },
  })

  //tab切换
  const [tabKey, setTabKey] = useState('batchList')
  const onTabChange = useCallback(
    (v: string) => {
      setTabKey(v)
      if (v === 'deviceList') {
        setPage((p) => ({
          ...p,
          pageNum: 1,
        }))
        queryClient.fetchQuery(['deviceList', params])
      }
      if (v === 'batchList') {
        setbatchPage((p) => ({
          ...p,
          pageNum: 1,
        }))
        queryClient.fetchQuery(['batchList', batchParams])
      }
    },
    [batchParams, params, queryClient],
  )
  useEffect(() => {
    if (visible) {
      setTabKey('batchList')
      setSearchParams({})
    }
  }, [visible])
  useEffect(() => {
    if (visible) {
      queryClient.fetchQuery(['batchList', batchParams])
      queryClient.fetchQuery(['deviceList', params])
    }
  }, [batchParams, params, queryClient, visible])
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
          &nbsp;{basicData?.name}
        </div>
      }
    >
      <div className={styles.panel}>
        <Row>
          <Col span={8}>
            <div className={styles.item}>
              <div className={styles.label}>{t('$升级类型：$')}</div>
              <div className={styles.value}>
                {pkgTypeOp?.filter((item: any) => item.value === basicData?.pkgType)?.[0]?.label}
              </div>
            </div>
          </Col>
          <Col span={8}>
            <div className={styles.item}>
              <div className={styles.label}>{t('$升级签名：$')}</div>
              <div className={styles.value}>{basicData?.sign}</div>
            </div>
          </Col>
          <Col span={8}>
            <div className={styles.item}>
              <div className={styles.label}>{t('$签名算法：$')}</div>
              <div className={styles.value}>{basicData?.signType}</div>
            </div>
          </Col>
        </Row>
        <Row>
          {basicInfo.map((item) => {
            return (
              <Col span={4} key={item.label}>
                <div className={styles.numItem} key={item.label}>
                  <div className={styles.label}>{item.label}</div>
                  <div className={styles.value}>
                    {basicData?.[item.value] || basicData?.[item.value] === 0
                      ? basicData?.[item.value]
                      : '--'}
                  </div>
                </div>
              </Col>
            )
          })}
        </Row>
      </div>
      <div className={styles.tabs}>
        <Tabs onChange={onTabChange} activeKey={tabKey}>
          <Tabs.TabPane tab={t('$批次管理$')} key={'batchList'}>
            <Table
              rowKey="id"
              columns={batchColumns}
              dataSource={batchList?.records}
              pagination={{
                current: batchPage.pageNum,
                pageSize: batchPage.pageSize,
                total: batchList?.total,
              }}
              onPageChange={setbatchPage}
              scroll={{
                y: 360,
              }}
            />

            <BacthDetail
              visible={showDetail}
              id={id}
              planId={planId}
              basicData={basicData}
              planStatus={planStatus}
              onCancel={() => {
                setShowDetail(false)
                setPlanId(undefined)
                queryClient.fetchQuery(['batchList', batchParams])
                setPlanStatus(undefined)
              }}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab={t('$设备列表$')} key={'deviceList'}>
            <div className={styles.search}>
              <SearchForm
                visible={visible}
                onSearch={(v) => {
                  setPage((p) => ({
                    ...p,
                    pageNum: 1,
                  }))
                  setSearchParams(v)
                  queryClient.fetchQuery(['deviceList', params])
                }}
                isBatch={false}
              />
            </div>

            <Table
              rowKey="id"
              columns={columns}
              dataSource={deviceList?.records}
              pagination={{
                current: page.pageNum,
                pageSize: page.pageSize,
                total: deviceList?.total,
              }}
              onPageChange={setPage}
              scroll={{
                y: 300,
              }}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab={t('$升级包信息$')} key={'packageInfo'}>
            <Row>
              {packageInfo.map((item) => {
                return (
                  <Col span={8} key={item.label}>
                    <div className={styles.item} key={item.label}>
                      <div className={styles.label}>{item.label}：</div>
                      <div className={styles.value}>
                        <TdWithCopy padding={0}>
                          {item.value === 'requireVerify' ? (
                            !!basicData?.[item.value] ? (
                              t('$是$')
                            ) : (
                              t('$否$')
                            )
                          ) : item.value === 'createTime' ? (
                            basicData?.[item.value] ? (
                              dayjs(basicData?.[item.value]).format('YYYY-MM-DD HH:mm:ss')
                            ) : (
                              '--'
                            )
                          ) : item.value === 'pkgUrl' ? (
                            <a
                              href={basicData?.[item.value]}
                              target="_blank"
                              download
                              rel="noreferrer"
                            >
                              <span
                                style={{
                                  color: '#2f73e6',
                                  cursor: 'point',
                                }}
                              >
                                {t('$下载$')}
                              </span>
                            </a>
                          ) : item.value === 'pkgType' ? (
                            pkgTypeOp?.filter((i: any) => i.value === basicData?.pkgType)?.[0]
                              ?.label
                          ) : basicData?.[item.value] || basicData?.[item.value] === 0 ? (
                            basicData?.[item.value]
                          ) : (
                            '--'
                          )}
                        </TdWithCopy>
                      </div>
                    </div>
                  </Col>
                )
              })}
            </Row>
          </Tabs.TabPane>
        </Tabs>
      </div>
    </Drawer>
  )
}
export default Detail
