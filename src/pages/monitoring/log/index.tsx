/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2023-11-15 10:36:44
 * @Description: 产品管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { useState, useMemo, useEffect, useCallback } from 'react'
import { Table, Title } from '@components'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { DeviceApi, ModelApi } from '@/api/device'
import { useColumn } from './const'
import styles from './index.module.less'
import { Button, Col, Form, Modal, Row, message } from 'antd'
import dayjs from 'dayjs'
import { handleCopyValue } from '@/utils/copy'
import { useTranslation } from 'react-i18next'
const Log: React.FC = () => {
  const { t } = useTranslation('monitoring')
  const { i18n } = useTranslation()
  const queryClient = useQueryClient()
  const didFromUrl = new URLSearchParams(window.location.search).get('did')

  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const [searchParams, setSearchParams] = useState<any>({})
  const params = useMemo(() => {
    return {
      ...page,
      ...searchParams,
      orders: 'create_time.desc',
    }
  }, [page, searchParams])

  // 获取列表
  const { isFetching, data: deviceServerLogList } = useQuery(
    ['deviceServerLogPage', params],
    async () => {
      if (!params?.did || !params?.startTime || !params?.endTime) {
        return {
          data: [],
          total: 0,
        }
      }
      const res: any = await DeviceApi.getDeviceServerLogPage(params)
      return res.data
    },
  )

  // 获取连接协议
  const { data: logTypeOp } = useQuery(['logTypeOp'], async () => {
    const res: any = await ModelApi.getDictItem({
      dictCode: 'SERVER_LOG_TYPE',
    })
    return res.data.map((item: any) => ({
      label: i18n.language === 'zh_CN' ? item.name : item.enName,
      value: item.code,
    }))
  })

  // 设备日志查看
  const [showLogDetail, setShowLogDetail] = useState(false)
  const [logData, setIogData] = useState<any>(null)
  const openDetaill = (record: any) => {
    setShowLogDetail(true)
    setIogData(record)
  }
  const onLogDeailCancel = () => {
    setShowLogDetail(false)
    setIogData(null)
  }

  //复制功能
  const onCopy = useCallback((v: string) => {
    handleCopyValue(`日志内容：${v}`)
      .then(() => {
        message.success(t('$复制成功$'))
      })
      .catch(() => {
        message.success(t('$复制失败，请手动复制$'))
      })
  }, [])

  // 表格操作栏配置
  const columns = useColumn(openDetaill, logTypeOp)
  const [form] = Form.useForm()
  useEffect(() => {
    //默认当天
    form.resetFields()
    form.setFieldsValue({
      time: [dayjs().startOf('day'), dayjs().endOf('day')],
    })
    setSearchParams({
      startTime: new Date(dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime(),
      endTime: new Date(dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime(),
      time: undefined,
    })
  }, [form])
  useEffect(() => {
    if (didFromUrl) {
      form.resetFields()
      form.setFieldsValue({
        ...form.getFieldsValue(),
        time: [dayjs().startOf('day'), dayjs().endOf('day')],
        did: didFromUrl,
      })
      setPage((p) => ({
        ...p,
        pageNum: 1,
      }))
      setSearchParams({
        ...form.getFieldsValue(),
        startTime: new Date(dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime(),
        endTime: new Date(dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime(),
        time: undefined,
        did: didFromUrl,
      })
    }
  }, [didFromUrl, form])
  return (
    <Main>
      <Title>
        <SearchForm
          form={form}
          onSearch={(v) => {
            if (!v?.did) {
              message.warning(t('$请输入设备系统ID$'))
            }
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
            setSearchParams(v)
            queryClient.fetchQuery(['deviceServerLogPage', params])
            //清除url上的参数
            // if (didFromUrl) {
            //   window.history?.replaceState({}, '', window.location.pathname)
            //   setSearchParams({ ...v, did: '' })
            // } else {
            //   setSearchParams(v)
            //   queryClient.fetchQuery(['deviceServerLogPage', params])
            // }
          }}
          logTypeOp={logTypeOp}
          didFromUrl={didFromUrl}
        />
      </Title>

      <Table
        rowKey={() => {
          //设置4位随机数
          const charactors = '1234567890'
          let value = '',
            i,
            j
          for (j = 1; j <= 4; j++) {
            i = 10 * Math.random()
            value = value + charactors.charAt(i)
          }
          return value
        }}
        columns={columns}
        dataSource={deviceServerLogList?.records}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: deviceServerLogList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />

      <Modal
        open={showLogDetail}
        onCancel={onLogDeailCancel}
        title={t('$查看详情$')}
        footer={[
          <Button key="back" onClick={onLogDeailCancel}>
            {t('$关闭$')}
          </Button>,
        ]}
      >
        <Row className={styles.logDetail}>
          <Col span={24}>
            <div className={styles.item}>
              <div className={styles.label}>Topic:</div>
              <div className={styles.value}> {logData?.topic || '--'}</div>
            </div>
          </Col>
          <Col span={24}>
            <div className={styles.item}>
              <div className={styles.label}>{t('$时间:$')}</div>
              <div className={styles.value}>
                {' '}
                {logData?.time ? dayjs(logData?.time).format('YYYY-MM-DD HH:mm:ss') : '--'}
              </div>
            </div>
          </Col>
          <Col span={24}>
            <div className={styles.item}>
              <div className={styles.label}>{t('$内容:$')}</div>
              <div className={styles.value}>
                <span className={styles.content}> {logData?.payload || '--'}</span>
                {logData?.payload && (
                  <span className={styles.copy} onClick={() => onCopy(logData?.payload)}>
                    {t('$复制$')}
                  </span>
                )}
              </div>
            </div>
          </Col>
        </Row>
      </Modal>
    </Main>
  )
}
export default Log
