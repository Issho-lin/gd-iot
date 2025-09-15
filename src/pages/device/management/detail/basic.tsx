/*
 * @Author: liuyue
 * @Date: 2023-05-15 15:07:45
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 10:23:42
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Col, Row, Switch } from 'antd'
import styles from './index.module.less'
import dayjs from 'dayjs'
import { ProductNodeTypeMap } from '@/constans/product'
import { DeviceStatusMap } from '@/constans/device'
import { TdWithCopy } from '@components'

const Basic: React.FC<{ data: any; onCheck?: any; basicInfo: any }> = ({
  data,
  onCheck,
  basicInfo,
}) => {
  return (
    <Row>
      {basicInfo.map((item: any) => {
        return (
          <Col span={12} key={item.label}>
            <div className={styles.item} key={item.label}>
              <div className={styles.label}>{item.label}:</div>
              <div className={styles.value}>
                {['createTime', 'latestMsgTime', 'updateTime'].includes(item.value) ? (
                  <TdWithCopy padding={0}>
                    {data?.[item.value]
                      ? dayjs(data?.[item.value]).format('YYYY-MM-DD HH:mm:ss')
                      : '--'}
                  </TdWithCopy>
                ) : item.value === 'nodeType' ? (
                  <TdWithCopy padding={0}>
                    {ProductNodeTypeMap.get(data?.nodeType) ?? '--'}
                  </TdWithCopy>
                ) : item.value === 'onlineStatus' ? (
                  <TdWithCopy padding={0}>
                    {DeviceStatusMap.get(data?.onlineStatus) ?? '--'}
                  </TdWithCopy>
                ) : item.value === 'tags' ? (
                  <TdWithCopy padding={0}>
                    {data?.[item.value]
                      ?.map((v: { tagName: any }) => {
                        return v.tagName
                      })
                      ?.join(',') || '--'}
                  </TdWithCopy>
                ) : item.value === 'enableServerLog' ? (
                  <Switch checked={data?.[item.value]} onChange={(checked) => onCheck(checked)} />
                ) : (
                  <TdWithCopy padding={0}>{data?.[item.value] || '--'}</TdWithCopy>
                )}
              </div>
            </div>
          </Col>
        )
      })}
    </Row>
  )
}

export default Basic
