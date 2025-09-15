/*
 * @Author: linqibin
 * @Date: 2023-05-05 09:58:53
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-23 11:28:05
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useEffect, useMemo, useState } from 'react'
import Main from '@/layouts/main'
import { Col, Divider, Form, Input, Row, Space, Tag } from 'antd'
import { Icon, Text, Title, Upload } from '@components'
import { useUserStore } from '@/store/user'
import { UserApi } from '@api'
import { useMutation } from '@tanstack/react-query'
import UpdatePassword from './password'
import styles from './index.module.less'
import { useTranslation } from 'react-i18next'
const User: React.FC = () => {
  const { t } = useTranslation('user')
  const [userInfo, updateHeadPhoto, updateRealName] = useUserStore((state) => [
    state.userInfo,
    state.updateHeadPhoto,
    state.updateRealName,
  ])
  const [form] = Form.useForm()
  useEffect(() => {
    if (!userInfo) {
      return
    }
    form.setFieldsValue(userInfo)
  }, [form, userInfo])
  const { mutate } = useMutation(
    ['updateUserInfo'],
    async (params: UserApi.ReqUpdateUserInfo) => {
      const res = await UserApi.updateUserInfo(params)
      return {
        ...res,
        ...params,
      }
    },
    {
      onSuccess: ({ code, headPhoto, realName }) => {
        if (code !== 200) {
          return
        }
        if (headPhoto) {
          updateHeadPhoto(headPhoto)
        }
        if (realName) {
          updateRealName(realName)
          form.setFieldsValue({
            realName,
          })
        }
      },
    },
  )
  const [isEdit, setIsEdit] = useState(false)
  const onConfirm = (v: string) => {
    mutate({
      realName: v,
    })
    setIsEdit(false)
  }
  const roleNames = useMemo(() => {
    return userInfo?.roleNames?.split(',') ?? []
  }, [userInfo?.roleNames])
  const projectNames = useMemo(() => {
    return userInfo?.projectNames?.split(',') ?? []
  }, [userInfo?.projectNames])
  return (
    <Main>
      <div className={styles.user}>
        <Title />
        <Row>
          <Col
            style={{
              marginRight: 74,
            }}
          >
            <Upload
              listType="picture-circle"
              imagePath={userInfo?.imagePath}
              value={userInfo?.headPhoto}
              onChange={(v) =>
                mutate({
                  headPhoto: v,
                })
              }
            />
          </Col>
          <Col span={18}>
            <Form
              form={form}
              style={{
                width: 1000,
              }}
              labelCol={{
                span: 6,
              }}
              wrapperCol={{
                span: 18,
              }}
              colon={false}
              labelAlign="left"
            >
              <Row>
                <Col span={12}>
                  <Form.Item label={t('$账号昵称$')}>
                    <Space>
                      <Form.Item name="realName" noStyle>
                        {isEdit ? (
                          <Input.Search
                            style={{
                              width: 260,
                            }}
                            enterButton={<Icon name="confirm" />}
                            onSearch={onConfirm}
                          />
                        ) : (
                          <Text />
                        )}
                      </Form.Item>
                      {!isEdit && (
                        <Icon
                          className={styles.editor}
                          name="editor"
                          onClick={() => setIsEdit(true)}
                        />
                      )}
                    </Space>
                  </Form.Item>
                  <Form.Item name="loginName" label={t('$账号ID$')}>
                    <Text />
                  </Form.Item>
                  <Form.Item name="mobile" label={t('$手机号码$')}>
                    <Text />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="email" label={t('$联系邮箱$')}>
                    <Text />
                  </Form.Item>
                  <Form.Item name="projectNum" label={t('$项目数$')}>
                    <Text />
                  </Form.Item>
                  <Form.Item name="lastLoginTime" label={t('$最近登录时间$')}>
                    <Text />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Col>
        </Row>
        <Divider />
        <h3 className={styles.title}>{t('$安全设置$')}</h3>
        <Row>
          <span className={styles['pass-label']}>{t('$密码$')}</span>
          <Space>
            <span>********</span>
            <UpdatePassword />
          </Space>
        </Row>
        <Divider />
        <Row>
          <Col span={12}>
            <h3 className={styles.title}>{t('$我的角色$')}</h3>
            <Space size={[0, 8]} wrap>
              {roleNames.map((item, index) => (
                // eslint-disable-next-line react/no-array-index-key
                <Tag color="gold" key={index}>
                  {item}
                </Tag>
              ))}
            </Space>
          </Col>
          <Col span={12}>
            <h3 className={styles.title}>{t('$我的项目$')}</h3>
            <Space size={[0, 8]} wrap>
              {projectNames.map((item, index) => (
                // eslint-disable-next-line react/no-array-index-key
                <Tag color="cyan" key={index}>
                  {item}
                </Tag>
              ))}
            </Space>
          </Col>
        </Row>
      </div>
    </Main>
  )
}
export default User
