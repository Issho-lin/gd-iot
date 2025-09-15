/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-17 14:11:29
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Col, Drawer, Row } from 'antd'
import styles from './detail.module.less'
import { Icon, Table, TdWithCopy } from '@components'
import { _appColumns, _userColumns, basicInfo, projectTypeOptions } from './const'
import { useColumn } from '@hooks'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ProjectByOrgApi } from '@/api/setting'
import { useTranslation } from 'react-i18next'
const Detail: React.FC<{
  onCancel: () => void
  visible: boolean
  projectId: any
}> = ({ onCancel, visible, projectId }) => {
  const { t } = useTranslation('setting')
  const queryClient = useQueryClient()
  // 获取项目列表
  const { data: projectDetail } = useQuery(['projectDetail', projectId, visible], async () => {
    if (!projectId || !visible) {
      return {
        thirdAppProjectVOList: [],
        userProjectVOList: [],
      }
    }
    const res: any = await ProjectByOrgApi.getProjectDetail({
      projectId: projectId,
    })
    return res.data
  })

  // 应用权限
  const onAppAction = async (type: string, record: any) => {
    console.log(type)
    if (type === 'disassociate') {
      console.log(record)
      const res = await ProjectByOrgApi.removeProjectAppConn({
        appId: record.thirdId,
        projectId: projectId,
      })
      if (res.code === 200) {
        queryClient.fetchQuery(['projectDetail', projectId, visible])
      }
    }
  }
  const [appColumns] = useColumn({
    columns: _appColumns,
    actions: ['disassociate'],
    onClick: onAppAction,
    fixed: 'right',
    width: 100,
  })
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
          {t('$项目详情$')}
        </div>
      }
    >
      <div className={styles.basicInfo}>
        <div className={styles.title}>{t('$项目基础信息$')}</div>
        <div className={styles.content}>
          <Row>
            {basicInfo.map((item: any) => {
              return (
                <Col span={8} key={item.label}>
                  <div className={styles.item} key={item.label}>
                    <div className={styles.label}>{item.label}：</div>
                    <div className={styles.value}>
                      <TdWithCopy padding={0}>
                        {item.value === 'regionInfo'
                          ? (projectDetail?.province || '') +
                              (projectDetail?.city || '') +
                              (projectDetail?.district || '') || '--'
                          : item.value === 'orgName'
                          ? projectDetail?.orgId === 1
                            ? t('$全国$')
                            : projectDetail?.orgName
                          : item.value === 'sourceType'
                          ? projectTypeOptions.filter(
                              (item) => item.value === projectDetail?.sourceType,
                            )[0]?.label || '--'
                          : projectDetail?.[item.value] || '--'}
                      </TdWithCopy>
                    </div>
                  </div>
                </Col>
              )
            })}
          </Row>
        </div>
      </div>
      <div className={styles.title}>{t('$项目应用权限$')}</div>
      <Table
        rowKey="thirdId"
        columns={appColumns}
        dataSource={projectDetail?.thirdAppProjectVOList}
        pagination={false}
        // scroll={{ y: 200 }}
      />

      <div className={styles.title}>{t('$项目用户权限$')}</div>
      <Table
        rowKey="userId"
        columns={_userColumns}
        dataSource={projectDetail?.userProjectVOList}
        pagination={false}
        // scroll={{ y: 200 }}
      />
    </Drawer>
  )
}
export default Detail
