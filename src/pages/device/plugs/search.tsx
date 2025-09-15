/*
 * @Author: liuyue
 * @Date: 2023-10-23 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-23 14:56:44
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import ModelSelect from '@/components/select/model'
import { Form, Button } from 'antd'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
}
const SearchForm: React.FC<IP> = ({ onSearch }) => {
  const { t } = useTranslation('device')
  const [form] = Form.useForm()
  const handleReset = () => {
    onSearch?.({})
  }
  const handleSearch = () => {
    onSearch?.({
      ...form.getFieldsValue(),
    })
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="productKey">
        <ModelSelect width={160} />
      </Form.Item>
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
