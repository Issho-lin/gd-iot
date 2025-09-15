/*
 * @Author: linqibin
 * @Date: 2023-05-10 08:38:46
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-25 15:23:33
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useEffect, useCallback } from 'react'
import { Form, Input, Tree, TreeSelect } from 'antd'
import cx from 'classnames'
import styles from './left.module.less'
import { Icon, Modal } from '@/components'
import modal from 'antd/es/modal'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ProjectByOrgApi } from '@/api/setting'
import { buildOrgTree } from '@/utils/tree'
import { useTranslation } from 'react-i18next'
interface IP {
  onChange?: (key: React.Key) => void
  title?: string
}
const LeftTree: React.FC<IP> = ({ onChange, title }) => {
  const { t } = useTranslation('setting')
  const queryClient = useQueryClient()
  // 获取列表
  const { data: treeData } = useQuery(['orgTree'], async () => {
    const res = await ProjectByOrgApi.getOrgTree()
    const { code, data } = res
    if (code === 200 && data) {
      return buildOrgTree(data)
    }
    return []
  })
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([])
  const [selectedNode, setSelectedNode] = useState<any>({})
  const onSelect = useCallback(
    (
      keys: React.Key[],
      e: {
        node: any
      },
    ) => {
      if (!keys.length) {
        return
      }
      setSelectedKeys(keys)
      setSelectedNode({
        parentId: e.node.parentId,
        orgName: e.node.title,
        sort: e.node.sort,
      })
    },
    [],
  )
  useEffect(() => {
    onChange?.(selectedKeys[0])
  }, [onChange, selectedKeys])

  // 默认取第一个
  useEffect(() => {
    if (!title && !selectedKeys.length && treeData?.length) {
      setSelectedKeys([treeData[0].key])
    }
  }, [selectedKeys, treeData, title])

  //增删改查机构
  const [visible, setVisible] = useState(false)
  const [editKey, setEditKey] = useState<any>(undefined)
  const [form] = Form.useForm()
  const onAddOrg = useCallback(() => {
    setVisible(true)
    setEditKey(undefined)
  }, [])
  const onEditOrg = useCallback(() => {
    setVisible(true)
    setEditKey(selectedKeys[0])
    form.setFieldsValue(selectedNode)
  }, [form, selectedKeys, selectedNode])

  // 新增编辑接口
  const { mutate: onAddOrUpdataOrgFinish } = useMutation(
    ['addOrUpdateOrg'],
    async (param: any) => {
      if ('orgId' in param && param.orgId) {
        // 编辑
        const res = await ProjectByOrgApi.updateOrg(param)
        return {
          code: res.code,
          param: param,
        }
      }
      const res = await ProjectByOrgApi.addOrg(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code, param }) => {
        if (code !== 200) {
          return
        }
        setVisible(false)
        form.resetFields()
        queryClient.fetchQuery(['orgTree'])
        if (param) {
          setSelectedNode({
            parentId: param?.parentId,
            orgName: param?.orgName,
            sort: param?.sort,
          })
        }
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteOrg'],
    async (param: any) => {
      const res = await ProjectByOrgApi.deleteOrg(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        queryClient.fetchQuery(['orgTree'])
      },
    },
  )
  const onFinish = useCallback(
    (value: any) => {
      onAddOrUpdataOrgFinish({
        ...value,
        orgId: editKey,
      })
    },
    [editKey, onAddOrUpdataOrgFinish],
  )
  const onDeleteOrg = useCallback(() => {
    //弹窗确认删除
    modal.confirm({
      title: t('$提示$'),
      content: `${t('$确认删除$')}${selectedNode.orgName}${t('$吗$')}`,
      onOk: () => {
        onDelete({
          orgId: selectedKeys[0],
        })
        console.log(t('$删除成功$'))
      },
    })
  }, [onDelete, selectedKeys, selectedNode?.orgName])
  const onValidatorChange = useCallback(
    (e: any, key: string) => {
      //截取出中文、英文和数字
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 30)
      form.setFieldsValue({
        [key]: newValue,
      })
    },
    [form],
  )
  return (
    <div
      className={cx(styles['left-layout-tree'])}
      style={{
        paddingTop: !title ? 27 : 0,
      }}
    >
      <h3 className={styles.title}>
        <span>{t('$机构$')}</span>
        <div className={styles.tool}>
          <Icon name="roundadd" color="#2878ff" size={14} onClick={onAddOrg} />
          {selectedKeys[0] !== 1 && (
            <Icon name="edit" color="#2878ff" size={14} onClick={onEditOrg} />
          )}
          {selectedKeys[0] !== 1 && (
            <Icon name="delete" color="#2878ff" size={14} onClick={onDeleteOrg} />
          )}
        </div>
      </h3>

      {!!treeData?.length && (
        <Tree
          treeData={treeData}
          onSelect={onSelect}
          selectedKeys={selectedKeys}
          defaultExpandAll={true}
        />
      )}

      <Modal
        title={editKey ? t('$编辑机构$') : t('$新增机构$')}
        open={visible}
        width={630}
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
            span: 6,
          }}
          wrapperCol={{
            span: 16,
          }}
        >
          <Form.Item
            name="orgName"
            label={t('$组织名称$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入组织名称(仅支持中英文和数字)$')}
              maxLength={30}
              onBlur={(e) => onValidatorChange(e, 'orgName')}
              showCount
              disabled={!!editKey}
            />
          </Form.Item>
          <Form.Item
            name="parentId"
            label={t('$上级组织$')}
            rules={[
              {
                required: true,
                message: t('$请选择上级组织$'),
              },
            ]}
          >
            <TreeSelect
              showSearch
              style={{
                width: '100%',
              }}
              dropdownStyle={{
                maxHeight: 400,
                overflow: 'auto',
              }}
              placeholder={t('$请选择上级组织$')}
              allowClear
              treeDefaultExpandAll
              treeData={treeData}
            />
          </Form.Item>
          <Form.Item
            name="sort"
            label={t('$排序$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input placeholder={t('$请输入排序$')} maxLength={30} showCount type="number" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
export default LeftTree
