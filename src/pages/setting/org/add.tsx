import { Upload, Modal } from '@components'
import type { FormInstance } from 'antd'
import { Space, Tooltip, Typography } from 'antd'
import { Input } from 'antd'
import { Form, TreeSelect } from 'antd'
import { useState, useEffect } from 'react'
import styles from './add.module.less'
import type { DefaultOptionType } from 'antd/es/select'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  showParent: boolean
  orgId?: number
  orgTree?: DefaultOptionType[]
  onFinish?: (value: any) => void
  imagePath?: string
  confirmLoading: boolean
}
const AddModal: React.FC<IP> = ({
  visible,
  onCancel,
  showParent,
  form,
  orgId,
  orgTree,
  onFinish,
  imagePath,
  confirmLoading,
}) => {
  const { t } = useTranslation('setting')
  const [parentId, setParentId] = useState<React.Key>()
  useEffect(() => {
    if (visible) {
      const _parentId = form.getFieldValue('parentId')
      setParentId(_parentId)
    } else {
      form.resetFields()
    }
  }, [form, visible])
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      onOk={() => form.submit()}
      title={orgId ? t('$编辑机构$') : t('$新增机构$')}
      wrapClassName="org-modal-form"
      confirmLoading={confirmLoading}
    >
      <Form
        labelCol={{
          span: 7,
        }}
        wrapperCol={{
          span: 14,
        }}
        onFinish={onFinish}
        form={form}
      >
        <Form.Item
          name="parentId"
          label={t('$上级机构$')}
          style={
            showParent
              ? {}
              : {
                  display: 'none',
                }
          }
        >
          <TreeSelect
            treeData={orgTree}
            allowClear={!orgId}
            onChange={setParentId}
            dropdownMatchSelectWidth={false}
            dropdownStyle={{
              paddingRight: 10,
            }}
            showSearch
            treeNodeFilterProp="title"
          />
        </Form.Item>
        {!showParent && !!parentId && (
          <Form.Item label={t('$上级机构$')} name="parentName">
            <span>{form.getFieldValue('parentName')}</span>
          </Form.Item>
        )}
        {!!orgId && (
          <Form.Item name="orgCode" label={t('$机构编号$')}>
            <span>{form.getFieldValue('orgCode')}</span>
          </Form.Item>
        )}
        <Form.Item
          name="orgName"
          label={t('$机构名称$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input />
        </Form.Item>
        {!parentId && (
          <>
            <Form.Item label={t('$上传企业logo$')} className="logo-item">
              <Space>
                <Form.Item name="companyLogo" noStyle>
                  <Upload
                    className={styles['logo-uploader']}
                    width="90px"
                    height="90px"
                    imagePath={imagePath}
                  />
                </Form.Item>
                <Tooltip title={t('$显示于网站导航栏左边, 建议尺寸不低于48 x 48px$')}>
                  <Typography.Link href="#API">
                    <QuestionCircleOutlined />
                  </Typography.Link>
                </Tooltip>
              </Space>
            </Form.Item>
            <Form.Item name="companyName" label={t('$企业名称$')} className="companyName-item">
              <Input />
            </Form.Item>
            <Form.Item label={t('$web标签图标$')} className="favicon-item">
              <Space>
                <Form.Item name="webTabIcon" noStyle>
                  <Upload
                    className={styles['favicon-uploader']}
                    width="50px"
                    height="50px"
                    imagePath={imagePath}
                  />
                </Form.Item>
                <Tooltip title={t('$显示于浏览器页签， 建议尺寸16 x 16px至32 x 32px$')}>
                  <Typography.Link href="#API">
                    <QuestionCircleOutlined />
                  </Typography.Link>
                </Tooltip>
              </Space>
            </Form.Item>
            <Form.Item name="webTabName" label={t('$web标签名称$')}>
              <Input />
            </Form.Item>
          </>
        )}
      </Form>
    </Modal>
  )
}
export default AddModal
