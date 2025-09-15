/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-19 15:17:31
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Col, Drawer, Input, Row, Tabs } from 'antd'
import styles from './detail.module.less'
import { FuncButton, Icon, Table, TdWithCopy } from '@components'
import { basicInfo, detailMap } from './const'
import { useState, useCallback, useEffect, useMemo } from 'react'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { TagApi } from '@/api/device'
import dayjs from 'dayjs'
import { TagTypeMap } from '@/constans/tag'
import Associate from './associate'
import { useTranslation } from 'react-i18next'
const Detail: React.FC<{
  onCancel: () => void
  visible: boolean
  id?: any
  basicData: any
  confirmLoading?: boolean
}> = ({ onCancel, visible, id, basicData }) => {
  const { t } = useTranslation('device')
  const tagType: string = useMemo(() => {
    console.log(basicData?.tagType)
    return basicData?.tagType || 'DEVICE'
  }, [basicData])

  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })

  //tab切换
  const [tabKey, setTabKey] = useState('info')
  const onTabChange = useCallback((v: string) => {
    setTabKey(v)
  }, [])
  const [searchKey, setSearchKey] = useState('')
  const [searchVal, setSearchVal] = useState('')
  useEffect(() => {
    if (!visible) {
      setTabKey('info')
      setSearchKey('')
      setSearchVal('')
    }
  }, [visible])
  const queryClient = useQueryClient()

  // 获取列表
  const { isFetching, data: detailList } = useQuery(
    ['detailPage', searchKey, page, visible],
    async () => {
      if (!id || !visible) {
        return {
          total: 0,
          records: [],
        }
      }
      const res: any = await TagApi.getTagRelationPage({
        word: searchKey,
        ...page,
        tagId: id,
      })
      return res.data
    },
  )

  // 解绑
  const { mutate: onDelete } = useMutation(
    ['deleteProductPage'],
    async (param: { tagId: number; refIds: string[] }) => {
      const res = await TagApi.unbindTag(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        queryClient.fetchQuery(['detailPage', searchKey, page, visible])
      },
    },
  )

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    console.log(type)
    if (type === 'delete') {
      onDelete({
        tagId: id,
        refIds: [record.refId],
      })
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: detailMap.colums?.[tagType],
    actions: ['delete'],
    onClick: onAction,
    fixed: 'right',
    width: 80,
  })
  const [associateVisible, setAssociateVisible] = useState(false)
  const onAssociateCancel = useCallback(() => {
    setAssociateVisible(false)
  }, [])

  // 绑定成功
  const onAssociateSubmit = useCallback(() => {
    setPage((p) => ({
      ...p,
      pageNum: 1,
    }))
    queryClient.fetchQuery([
      'detailPage',
      searchKey,
      {
        pageSize: 10,
        pageNum: 1,
      },
      visible,
    ])
    onAssociateCancel()
  }, [onAssociateCancel, queryClient, searchKey, visible])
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
          &nbsp;{basicData?.tagName}
        </div>
      }
    >
      <div className={styles.tabs}>
        <Tabs onChange={onTabChange} activeKey={tabKey}>
          <Tabs.TabPane tab={t('$标签基础信息$')} key={'info'}>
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
                        ) : item.value === 'tagType' ? (
                          <TdWithCopy padding={0}>{TagTypeMap.get(tagType) ?? '--'}</TdWithCopy>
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
          <Tabs.TabPane tab={detailMap.title?.[tagType]} key={'list'}>
            <div className={styles.search}>
              <Input
                placeholder={detailMap.input?.[tagType]}
                maxLength={30}
                style={{
                  width: 300,
                }}
                value={searchVal}
                onChange={(e) => setSearchVal(e?.target?.value)}
              />
              <Button
                type="primary"
                onClick={() => {
                  setSearchKey(searchVal)
                  queryClient.fetchQuery(['detailPage', searchKey, page, visible])
                }}
              >
                {t('$搜索$')}
              </Button>
              <Button
                htmlType="reset"
                type="primary"
                onClick={() => {
                  setSearchKey('')
                  setSearchVal('')
                  queryClient.fetchQuery(['detailPage', searchKey, page, visible])
                }}
              >
                {t('$重置$')}
              </Button>
              <FuncButton
                code={['add']}
                render={{
                  add: (
                    <Button
                      type="primary"
                      onClick={() => {
                        setAssociateVisible(true)
                      }}
                    >
                      {detailMap.add?.[tagType]}
                    </Button>
                  ),
                }}
              />
            </div>

            <Table
              rowKey="refId"
              columns={columns}
              dataSource={detailList?.records}
              pagination={{
                current: page.pageNum,
                pageSize: page.pageSize,
                total: detailList?.total,
              }}
              onPageChange={setPage}
              loading={isFetching}
              scroll={{
                y: 480,
              }}
            />
          </Tabs.TabPane>
        </Tabs>

        <Associate
          visible={associateVisible}
          onCancel={onAssociateCancel}
          onSubmit={onAssociateSubmit}
          columns={detailMap.colums?.[tagType]}
          tagType={tagType}
          tagId={id}
        />
      </div>
    </Drawer>
  )
}
export default Detail
