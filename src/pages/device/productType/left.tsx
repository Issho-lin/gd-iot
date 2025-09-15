/*
 * @Author: liuyue
 * @Date: 2023-12-06 08:38:46
 * @LastEditors: liuyue
 * @LastEditTime: 2024-01-03 16:03:51
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useEffect, useCallback } from 'react'
import { Form, Input, message } from 'antd'
import cx from 'classnames'
import styles from './left.module.less'
import { Icon, Modal } from '@/components'
import modal from 'antd/es/modal'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { productType } from '@/api/device'
import { useTranslation } from 'react-i18next'
interface IP {
  onChange?: (id: any) => void
}
const LeftTree: React.FC<IP> = ({ onChange }) => {
  const { t } = useTranslation('device')
  const queryClient = useQueryClient()
  // 获取列表
  const { data: sceneData } = useQuery(['scenelist'], async () => {
    const res: any = await productType.getSceneTypeList()
    return res.data?.map((item: any) => {
      return {
        id: item.id,
        name: item.sceneTypeName,
        code: item.sceneTypeCode,
        productTypeNum: item.productTypeNum,
      }
    })
  })
  const [selectedKey, setSelectedKey] = useState<number>()
  const [selectedNode, setSelectedNode] = useState<any>()
  const onSelect = useCallback((item: { id: any }) => {
    setSelectedKey(item.id)
    setSelectedNode(item)
  }, [])
  useEffect(() => {
    onChange?.(selectedKey)
  }, [onChange, selectedKey])

  // 默认取第一个
  useEffect(() => {
    if (!selectedKey && sceneData?.length) {
      setSelectedKey(-1)
      setSelectedNode(undefined)
    }
  }, [selectedKey, sceneData])

  //增删改查场景
  const [visible, setVisible] = useState(false)
  const [editKey, setEditKey] = useState<any>(undefined)
  const [form] = Form.useForm()
  const onAddScene = useCallback(() => {
    setVisible(true)
    setEditKey(undefined)
  }, [])
  const onEditScene = useCallback(() => {
    setVisible(true)
    setEditKey(selectedKey)
    form.setFieldsValue({
      sceneTypeName: selectedNode?.name,
      sceneTypeCode: selectedNode?.code,
    })
  }, [form, selectedKey, selectedNode])

  // 新增编辑接口
  const { mutate: onAddOrUpdataSceneFinish } = useMutation(
    ['addOrUpdateScene'],
    async (param: any) => {
      if ('sceneTypeId' in param && param.sceneTypeId) {
        // 编辑
        const res = await productType.updataSceneType(param)
        return {
          code: res.code,
          param: param,
        }
      }
      const res = await productType.addSceneType(param)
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
        queryClient.fetchQuery(['scenelist'])
        if (param) {
          setSelectedNode({
            id: param?.sceneTypeId,
            name: param?.sceneTypeName,
            code: param?.sceneTypeCode,
          })
        }
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteScene'],
    async (param: any) => {
      const res = await productType.deleteSceneType(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        queryClient.fetchQuery(['scenelist'])
        setSelectedKey(undefined)
        setSelectedNode(undefined)
        message.success(t('$成功$'))
      },
    },
  )
  const onFinish = useCallback(
    (value: any) => {
      onAddOrUpdataSceneFinish({
        ...value,
        sceneTypeId: editKey,
      })
    },
    [editKey, onAddOrUpdataSceneFinish],
  )
  const onDeleteScene = useCallback(() => {
    //弹窗确认删除
    modal.confirm({
      title: t('$提示$'),
      content: `${t('$确认删除$')}${selectedNode.name}${t('$吗$')}`,
      onOk: () => {
        onDelete({
          sceneTypeId: selectedKey,
        })
      },
    })
  }, [onDelete, selectedKey, selectedNode?.name])
  const onValidatorNameChange = useCallback(
    (e: any, key: string) => {
      //截取出支持中英文和数字及-（）/ . #
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9\.\-\/\#\(\（\)\）]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 32)
      form.setFieldsValue({
        [key]: newValue,
      })
    },
    [form],
  )
  const onValidatorCodeChange = useCallback(
    (e: any, key: string) => {
      //截取出支持中英文和数字
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 32)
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
        paddingTop: 27,
      }}
    >
      <h3 className={styles.title}>
        <span>
          {t('$场景类型($')}
          {sceneData?.length || 0})
        </span>
        <div className={styles.tool}>
          <Icon name="roundadd" color="#2878ff" size={14} onClick={onAddScene} />
          {
            //自定义场景类型
            selectedKey !== 122147421139972 && selectedKey !== -1 && (
              <>
                <Icon name="edit" color="#2878ff" size={14} onClick={onEditScene} />
                <Icon name="delete" color="#2878ff" size={14} onClick={onDeleteScene} />
              </>
            )
          }
        </div>
      </h3>

      {!!sceneData?.length && (
        <div className={styles.scenelist}>
          <div
            className={cx(styles.item, {
              [styles.active]: selectedKey === -1,
            })}
            key={-1}
            onClick={() => {
              setSelectedKey(-1)
              setSelectedNode(undefined)
            }}
          >
            {t('$全部$')}
          </div>
          {sceneData?.map((item: any) => {
            return (
              <div
                className={cx(styles.item, {
                  [styles.active]: selectedKey === item.id,
                })}
                key={item.id}
                onClick={() => onSelect(item)}
              >
                {item.name} ({item.productTypeNum})
              </div>
            )
          })}
        </div>
      )}

      <Modal
        title={editKey ? t('$编辑场景类型$') : t('$新增场景类型$')}
        open={visible}
        width={666}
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
            name="sceneTypeCode"
            label={t('$场景类型编码$')}
            rules={[
              {
                required: false,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入场景类型编码(支持中英文和数字)$')}
              maxLength={32}
              onBlur={(e) => onValidatorCodeChange(e, 'sceneTypeCode')}
              showCount
              disabled={!!editKey}
            />
          </Form.Item>
          <Form.Item
            name="sceneTypeName"
            label={t('$场景类型名称$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$请输入场景类型名称(支持中英文和数字及-（）/ . #)$')}
              maxLength={32}
              onBlur={(e) => onValidatorNameChange(e, 'sceneTypeName')}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
export default LeftTree
