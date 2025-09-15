/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2024-01-03 16:03:51
 * @LastEditors: liuyue
 * @LastEditTime: 2024-04-22 17:30:04
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useEffect, useCallback } from 'react'
import { Form, Input, Select, message } from 'antd'
import cx from 'classnames'
import styles from './left.module.less'
import { Icon, Modal } from '@/components'
import modal from 'antd/es/modal'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChatApi } from '@/api/devlop'
import { useUserStore } from '@store/user'
import { CommonApi } from '@api'
import { useTranslation } from 'react-i18next'
interface IP {
  onChange?: (id: any) => void
  isOk?: boolean
}
const LeftTree: React.FC<IP> = ({ onChange, isOk }) => {
  const { t } = useTranslation('develop')
  const { i18n } = useTranslation()
  const userType = useUserStore((state) => state.userType)
  const queryClient = useQueryClient()
  // 获取列表
  const { data: roleData } = useQuery(['rolelist'], async () => {
    const res: any = await ChatApi.getRoleList()
    return res?.data || []
  })
  const [selectedKey, setSelectedKey] = useState<number>()
  const [selectedNode, setSelectedNode] = useState<any>()
  const onSelect = useCallback(
    (item: { id: any }) => {
      if (!isOk) {
        message.info(t('$请先等待AI的答案哦~$'))
        return
      }
      setSelectedKey(item.id)
      setSelectedNode(item)
      onChange?.(item)
    },
    [isOk, onChange],
  )

  // 默认取第一个
  useEffect(() => {
    if (!selectedKey && roleData?.length) {
      setSelectedKey(roleData[0]?.id)
      setSelectedNode(roleData[0])
      onChange?.(roleData[0])
    }
  }, [selectedKey, roleData, onChange])

  //增删改查场景
  const [visible, setVisible] = useState(false)
  const [editKey, setEditKey] = useState<any>(undefined)
  const [form] = Form.useForm()
  const onAddRole = useCallback(() => {
    setVisible(true)
    setEditKey(undefined)
  }, [])
  const onEditRole = useCallback(() => {
    setVisible(true)
    setEditKey(selectedKey)
    form.setFieldsValue({
      ...selectedNode,
    })
  }, [form, selectedKey, selectedNode])

  // 新增编辑接口
  const { mutate: onAddOrUpdataRoleFinish } = useMutation(
    ['addOrUpdateRole'],
    async (param: any) => {
      if ('id' in param && param.id) {
        // 编辑
        const res = await ChatApi.updataRole(param)
        return {
          code: res?.code,
          param: param,
        }
      }
      const res = await ChatApi.addRole(param)
      return {
        code: res?.code,
      }
    },
    {
      onSuccess: ({ code, param }) => {
        if (code !== 200) {
          return
        }
        setVisible(false)
        form.resetFields()
        queryClient.fetchQuery(['rolelist'])
        if (param) {
          setSelectedNode({
            ...param,
          })
        }
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteRole'],
    async (param: any) => {
      const res = await ChatApi.deleteRole(param)
      return {
        code: res?.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        queryClient.fetchQuery(['rolelist'])
        setSelectedKey(undefined)
        setSelectedNode(undefined)
        message.success(t('$成功$'))
      },
    },
  )
  const onFinish = useCallback(
    (value: any) => {
      onAddOrUpdataRoleFinish({
        ...value,
        id: editKey,
      })
    },
    [editKey, onAddOrUpdataRoleFinish],
  )
  const onDeleteRole = useCallback(() => {
    //弹窗确认删除
    modal.confirm({
      title: `${t('$确认删除$')}【${selectedNode.roleName}】${t('$吗$')}`,
      content: t('$提示：删除角色后，该角色下保存的对话也会被删除！$'),
      onOk: () => {
        onDelete({
          id: selectedKey,
        })
      },
    })
  }, [onDelete, selectedKey, selectedNode?.roleName])

  // 获取类型编码
  const { data: typeCodeOp } = useQuery(['typeCodeOp'], async () => {
    const res: any = await CommonApi.getSystemConstant({
      dictCode: 'AI_ROLE_TYPE',
    })
    return (
      res.data?.map((item: any) => ({
        label: i18n.language === 'zh_CN' ? item.name : item.enName,
        value: item.code,
      })) || []
    )
  })
  return (
    <div
      className={cx(styles['left-layout-tree'])}
      style={{
        paddingTop: 27,
      }}
    >
      <h3 className={styles.title}>
        <span>{t('$开发者角色$')}</span>
        {userType === 0 && (
          <div className={styles.tool}>
            <Icon name="addRole" color="#2878ff" size={16} onClick={onAddRole} />
            <Icon name="edit" color="#2878ff" size={16} onClick={onEditRole} />
            {roleData?.length > 1 && (
              <Icon name="delete" color="#2878ff" size={16} onClick={onDeleteRole} />
            )}
          </div>
        )}
      </h3>

      {!!roleData?.length && (
        <div className={styles.rolelist}>
          {roleData?.map((item: any) => {
            return (
              <div
                className={cx(styles.item, {
                  [styles.active]: selectedKey === item.id,
                })}
                key={item.id}
                onClick={() => onSelect(item)}
              >
                {item.roleName}
              </div>
            )
          })}
        </div>
      )}

      {!roleData?.length && (
        <div className={styles.nodata}>
          <div className={styles.icon} />
          {t('$暂无角色$')}
        </div>
      )}

      <Modal
        title={editKey ? t('$编辑开发者角色$') : t('$定义开发者角色$')}
        open={visible}
        width={888}
        onOk={() => form.submit()}
        onCancel={() => {
          form.resetFields()
          setVisible(false)
        }}
      >
        <Form
          form={form}
          onFinish={onFinish}
          labelCol={{
            span: 5,
          }}
          wrapperCol={{
            span: 16,
          }}
        >
          <Form.Item
            name="roleName"
            label={t('$角色名称$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input placeholder={t('$请输入角色名称$')} maxLength={64} showCount />
          </Form.Item>
          <Form.Item
            name="roleDesc"
            label={t('$角色描述$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input.TextArea
              rows={6}
              placeholder={t('$提供给AI的角色描述$')}
              maxLength={1024}
              showCount
            />
          </Form.Item>
          <Form.Item
            name="roleDefinition"
            label={t('$角色定义$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input.TextArea rows={6} placeholder={t('$提供给使用者的角色描述$')} />
          </Form.Item>
          <Form.Item
            name="extraDesc"
            label={t('$角色补充$')}
            rules={[
              {
                required: false,
              },
            ]}
          >
            <Input.TextArea rows={9} placeholder={t('$提供给AI的角色补充$')} />
          </Form.Item>
          <Form.Item
            name="typeCode"
            label={t('$类型编码$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Select
              placeholder={t('$请选择类型编码$')}
              options={typeCodeOp}
              allowClear
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
export default LeftTree
