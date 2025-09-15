/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2024-02-04 15:08:38
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Col, Drawer, Row, Tabs } from 'antd'
import styles from './detail.module.less'
import { Icon, Table, TdWithCopy } from '@components'
import {
  _detailDevicecolumns,
  batchInfo,
  retryIntervalOp,
  scopeTypeOp,
  upgradeTimeOp,
} from './const'
import { useState, useCallback, useEffect, useMemo } from 'react'
import { useColumn } from '@hooks'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { OtaApi } from '@/api/monitoring'
import SearchForm from './deviceSearch'
import modal from 'antd/es/modal'
import dayjs from 'dayjs'
import PieChart from './pie'
import BarChart from './bar'
import { useTranslation } from 'react-i18next'
const BacthDetail: React.FC<{
  onCancel: () => void
  visible: boolean
  id?: any
  planId?: any
  basicData?: any
  planStatus: any
}> = ({ onCancel, visible, id, basicData, planId, planStatus }) => {
  const { t } = useTranslation('monitoring')
  //tab切换
  const [tabKey, setTabKey] = useState('deviceList')
  const onTabChange = useCallback((v: string) => {
    setTabKey(v)
  }, [])
  // 获取批次信息
  const { data: batchData } = useQuery(['otaBatchInfo', planId, visible], async () => {
    if (!visible) {
      return {}
    }
    const res: any = await OtaApi.getOtaPlanDetail({
      planId,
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
      planId: planId,
      orders: 'create_time.desc',
    }
  }, [id, page, planId, searchParams])
  const queryClient = useQueryClient()
  const { data: deviceList } = useQuery(['batchBeviceList', params], async () => {
    if (!id || !planId) {
      return {
        total: 0,
        records: [],
      }
    }
    const res: any = await OtaApi.getOtaPlanDevicePage(params)
    return res.data
  })
  const { data: planStatistic } = useQuery(['planStatistic', planId], async () => {
    if (!planId) {
      return {
        pie: [],
        bar: {
          xAxis: [],
          data: [],
        },
      }
    }
    const res: any = await OtaApi.getOtaPlanStatistic({
      id: planId,
    })
    return {
      pie:
        !res?.data?.stat?.success && !res?.data?.stat?.failed
          ? []
          : [
              {
                name: t('$成功$'),
                value: res?.data?.stat?.success || 0,
              },
              {
                name: t('$失败$'),
                value: res?.data?.stat?.failed || 0,
              },
            ],
      bar: {
        xAxis: [
          t('$升级超时$'),
          t('$版本不匹配$'),
          t('$设备上报失败$'),
          t('$批次计划到期$'),
          t('$手动取消$'),
          t('$被其它任务覆盖$'),
        ],
        data:
          !res?.data?.stat?.failedDetail?.timeout &&
          !res?.data?.stat?.failedDetail?.mismatchVersion &&
          !res?.data?.stat?.failedDetail?.devicePostFail &&
          !res?.data?.stat?.failedDetail?.cancelByPlanEnded &&
          !res?.data?.stat?.failedDetail?.cancelByManual &&
          !res?.data?.stat?.failedDetail?.cancelByOtherPlan
            ? []
            : [
                res?.data?.stat?.failedDetail?.timeout || 0,
                res?.data?.stat?.failedDetail?.mismatchVersion || 0,
                res?.data?.stat?.failedDetail?.devicePostFail || 0,
                res?.data?.stat?.failedDetail?.cancelByPlanEnded || 0,
                res?.data?.stat?.failedDetail?.cancelByManual || 0,
                res?.data?.stat?.failedDetail?.cancelByOtherPlan || 0,
              ],
      },
    }
  })

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    if (type === 'cancelUpgrade') {
      modal.confirm({
        title: t('$是否确认取消升级？$'),
        onOk: async () => {
          const res = await OtaApi.cancelUpgrade({
            id: record.id,
          })
          if (res.code === 200) {
            queryClient.fetchQuery(['batchBeviceList', params])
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
            queryClient.fetchQuery(['batchBeviceList', params])
          }
        },
      })
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _detailDevicecolumns,
    actions: ['cancelUpgrade', 'reUpgrade'],
    onClick: onAction,
    fixed: 'right',
    width: 100,
    render: {
      cancelUpgrade: (record: any) =>
        !['END', 'CANCELED'].includes(planStatus) &&
        ['WAITING_PUSH', 'PUSHED', 'UPGRADING'].includes(record?.status) ? (
          <a>{t('$取消升级$')}</a>
        ) : null,
      reUpgrade: (record: any) =>
        !['END', 'CANCELED'].includes(planStatus) && record?.status === 'FAILED' ? (
          <a>{t('$重新升级$')}</a>
        ) : null,
    },
  })
  useEffect(() => {
    if (visible) {
      setTabKey('deviceList')
      setSearchParams({})
    }
  }, [visible])
  const batchShowInfo = useMemo(() => {
    let showInfo = batchInfo
    if (batchData?.upgradeTimeType === 'AT_ONCE') {
      showInfo = showInfo?.filter(
        (item) => item.value !== 'upgradeStartTime' && item.value !== 'upgradeStopTime',
      )
    }
    if (batchData?.retryInterval === 'DO_NOT_RETRY') {
      showInfo = showInfo?.filter((item) => item.value !== 'maxRetryNumber')
    }
    if (batchData?.planStrategyType === 'STATIC') {
      showInfo = showInfo?.filter((item) => item.value !== 'onlyForNewUploadVersion')
    }
    return showInfo
  }, [batchData?.planStrategyType, batchData?.retryInterval, batchData?.upgradeTimeType])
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
      <div className={styles.tabs}>
        <Tabs onChange={onTabChange} activeKey={tabKey}>
          <Tabs.TabPane tab={t('$设备列表$')} key={'deviceList'}>
            <div className={styles.search}>
              <SearchForm
                visible={visible}
                isBatch={true}
                onSearch={(v) => {
                  setPage((p) => ({
                    ...p,
                    pageNum: 1,
                  }))
                  setSearchParams(v)
                  queryClient.fetchQuery(['batchBeviceList', params])
                }}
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
                y: 400,
              }}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab={t('$批次信息$')} key={'packageInfo'}>
            <Row>
              {batchShowInfo.map((item) => {
                return (
                  <Col span={8} key={item.label}>
                    <div className={styles.item} key={item.label}>
                      <div className={styles.label}>{item.label}：</div>
                      <div className={styles.value}>
                        <TdWithCopy padding={0}>
                          {item.value === 'scopeType'
                            ? scopeTypeOp?.filter((i: any) => i.value === batchData?.scopeType)?.[0]
                                ?.label
                            : item.value === 'planStrategyType'
                            ? batchData?.planStrategyType === 'STATIC'
                              ? t('$静态升级$')
                              : t('$动态升级$')
                            : item.value === 'upgradeTimeType'
                            ? upgradeTimeOp?.filter(
                                (i: any) => i.value === batchData?.upgradeTimeType,
                              )?.[0]?.label
                            : item.value === 'retryInterval'
                            ? retryIntervalOp?.filter(
                                (i: any) => i.value === batchData?.retryInterval,
                              )?.[0]?.label
                            : item.value === 'coverPrePlan'
                            ? !!batchData?.coverPrePlan
                              ? t('$是$')
                              : t('$否$')
                            : item.value === 'upgradeStopTime' || item.value === 'upgradeStartTime'
                            ? batchData?.[item.value]
                              ? dayjs(batchData?.[item.value]).format('YYYY-MM-DD HH:mm:ss')
                              : '--'
                            : item.value === 'onlyForNewUploadVersion'
                            ? !!batchData?.onlyForNewUploadVersion
                              ? t('$是$')
                              : t('$否$')
                            : batchData?.[item.value] || batchData?.[item.value] === 0
                            ? batchData?.[item.value]
                            : '--'}
                        </TdWithCopy>
                      </div>
                    </div>
                  </Col>
                )
              })}
            </Row>
          </Tabs.TabPane>
          <Tabs.TabPane tab={t('$数据分析$')} key={'dataAnalysis'}>
            <Row>
              <Col span={24}>
                <div className={styles.item}>
                  <div className={styles.label}>{t('$批次Id：$')}</div>
                  <div className={styles.value}>
                    <TdWithCopy padding={0}>{planId}</TdWithCopy>
                  </div>
                </div>
              </Col>
            </Row>

            <div className={styles.echart}>
              <div className={styles.item}>
                <div className={styles.title}>{t('$升级成功率$')}</div>
                <div className={styles.chart}>
                  <PieChart seriesData={planStatistic?.pie} />
                </div>
              </div>

              <div className={styles.item}>
                <div className={styles.title}>{t('$失败原因分布$')}</div>
                <div className={styles.chart}>
                  <BarChart seriesData={planStatistic?.bar} />
                </div>
              </div>
            </div>
          </Tabs.TabPane>
        </Tabs>
      </div>
    </Drawer>
  )
}
export default BacthDetail
