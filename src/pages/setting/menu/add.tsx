import { Modal } from '@components'
import type { FormInstance } from 'antd'
import { Checkbox, Col, Form, Input, InputNumber, Row, TreeSelect } from 'antd'
import { WidgetsOpt } from '@/constans/widgets'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { DefaultOptionType } from 'antd/es/select'
import type { CheckboxChangeEvent } from 'antd/es/checkbox'
import type { CheckboxValueType } from 'antd/es/checkbox/Group'
import './add.less'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  treeData?: DefaultOptionType[]
  hasChildren: boolean
  form: FormInstance
  resId?: string
  onSubmit?: (values: any) => void
  confirmLoading: boolean
}
const AddModal: React.FC<IP> = ({
  visible,
  onCancel,
  treeData,
  hasChildren,
  form,
  onSubmit,
  resId,
  confirmLoading,
}) => {
  const { t } = useTranslation('setting')
  const [indeterminate, setIndeterminate] = useState(false)
  const [checkAll, setCheckAll] = useState(false)
  const [parentId, setParentId] = useState<React.Key>()
  const widgetValues = useMemo(() => {
    return WidgetsOpt.map((item) => item.value)
  }, [])
  const onChange = useCallback(
    (list: CheckboxValueType[]) => {
      setIndeterminate(!!list.length && list.length < widgetValues.length)
      setCheckAll(list.length === widgetValues.length)
    },
    [widgetValues.length],
  )
  const onCheckAllChange = useCallback(
    ({ target }: CheckboxChangeEvent) => {
      const { checked } = target
      form.setFieldsValue({
        operate: checked ? widgetValues : undefined,
      })
      setIndeterminate(false)
      setCheckAll(checked)
    },
    [widgetValues, form],
  )

  // 关闭弹窗重置表单
  useEffect(() => {
    if (!visible) {
      form.resetFields()
    }
  }, [visible, form])
  //   编辑弹窗默认值
  useEffect(() => {
    if (visible) {
      const values = form.getFieldValue('operate')
      const _parentId = form.getFieldValue('parentId')
      setParentId(_parentId)
      if (!values) {
        return
      }
      setIndeterminate(!!values.length && values.length < widgetValues.length)
      setCheckAll(values.length === widgetValues.length)
    }
  }, [widgetValues.length, form, visible])
  const source = useMemo(() => {
    return WidgetsOpt.map((item, index) => ({
      resCode: item.value,
      resName: item.label,
      sort: index + 1,
    }))
  }, [])
  //   提交
  const onFinish = (values: any) => {
    const { operate } = values
    const submitOperate = operate?.map((op: string) => {
      return source.find((s) => s.resCode === op)
    })
    onSubmit?.({
      ...values,
      operate: submitOperate,
    })
  }
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      onOk={() => form.submit()}
      title={resId ? t('$编辑菜单$') : t('$新增菜单$')}
      width={900}
      wrapClassName="menu-modal-form"
      confirmLoading={confirmLoading}
    >
      <Form
        form={form}
        labelCol={{
          span: 9,
        }}
        wrapperCol={{
          span: 15,
        }}
        onFinish={onFinish}
      >
        <Row>
          <Col span={12}>
            <Form.Item name="parentId" label={t('$上级菜单$')}>
              <TreeSelect
                treeData={treeData}
                treeDefaultExpandedKeys={[parentId as React.Key]}
                showSearch
                treeNodeFilterProp="title"
                allowClear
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
              <InputNumber
                style={{
                  width: '100%',
                }}
              />
            </Form.Item>
            <Form.Item name="resCode" label={t('$菜单编码$')}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="resName"
              label={t('$菜单名称$')}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              name="enName"
              label={t('$菜单英文名称$')}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item name="resUrl" label={t('$菜单地址$')}>
              <Input />
            </Form.Item>
          </Col>
        </Row>
        {!hasChildren && (
          <>
            <Form.Item
              label={t('$选择按钮$')}
              labelCol={{
                span: 3,
              }}
              wrapperCol={{
                span: 20,
              }}
              style={{
                paddingLeft: 15,
                display: 'flex',
                alignItems: 'baseline',
              }}
            >
              <Checkbox
                indeterminate={indeterminate}
                checked={checkAll}
                onChange={onCheckAllChange}
              >
                {t('$选择全部$')}
              </Checkbox>
              <Form.Item name="operate" noStyle>
                <Checkbox.Group onChange={onChange}>
                  <Row>
                    {WidgetsOpt.map((item) => (
                      <Col key={item.value} span={6}>
                        <Checkbox value={item.value}>{item.label}</Checkbox>
                      </Col>
                    ))}
                  </Row>
                </Checkbox.Group>
              </Form.Item>
            </Form.Item>
          </>
        )}
      </Form>
    </Modal>
  )
}
export default AddModal
