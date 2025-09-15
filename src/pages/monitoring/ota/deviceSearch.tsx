/*
 * @Author:  liuyue
 * @Date:  2023-07-25 10:25:40
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-15 16:51:46
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Form, Input, Button } from 'antd'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
  visible: boolean
  isBatch: boolean
}
const SearchForm: React.FC<IP> = ({ onSearch, visible, isBatch }) => {
  const { t } = useTranslation('monitoring')
  const [form] = Form.useForm()
  const handleReset = () => {
    onSearch?.({})
  }
  const handleSearch = () => {
    onSearch?.({
      ...form.getFieldsValue(),
    })
  }
  useEffect(() => {
    if (!visible) {
      form.resetFields()
    }
  }, [form, visible])
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="queryParam">
        <Input
          placeholder={t('$请输入设备Id/设备名称$')}
          style={{
            width: 200,
          }}
          maxLength={30}
        />
      </Form.Item>
      {!isBatch && (
        <Form.Item name="planId">
          <Input
            placeholder={t('$请输入批次Id$')}
            style={{
              width: 200,
            }}
            maxLength={30}
          />
        </Form.Item>
      )}

      <Form.Item>
        <Button type="primary" onClick={handleSearch}>
          {t('$搜索$')}
        </Button>
      </Form.Item>
      <Form.Item>
        <Button htmlType="reset" type="primary" onClick={handleReset}>
          {t('$重置$')}
        </Button>
      </Form.Item>
    </Form>
  )
}
export default SearchForm
