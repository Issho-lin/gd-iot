/*
 * @Author: linqibin
 * @Date: 2023-05-08 16:53:10
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-09 14:10:23
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Image } from 'antd'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'setting'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'setting',
  })
}
export const _columns = [
  {
    key: 'headPhoto',
    title: t('$头像$'),
    width: 80,
    render: (url: string, record: any) => {
      return url ? (
        <Image
          src={url}
          width={48}
          height={48}
          style={{
            borderRadius: '50%',
          }}
        />
      ) : (
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            lineHeight: '48px',
            textAlign: 'center',
            backgroundColor: record.color,
            color: '#fff',
            fontSize: 18,
          }}
        >
          {record.realName.slice(0, 1)}
        </div>
      )
    },
  },
  {
    key: 'realName',
    title: t('$姓名$'),
    ellipsis: true,
  },
  {
    key: 'loginName',
    title: t('$用户账号$'),
    ellipsis: true,
  },
  {
    key: 'roleNames',
    title: t('$角色名称$'),
    ellipsis: true,
  },
  {
    key: 'mobile',
    title: t('$手机号$'),
    ellipsis: true,
  },
  {
    key: 'creatorName',
    title: t('$创建人名称$'),
    ellipsis: true,
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
  },
]
