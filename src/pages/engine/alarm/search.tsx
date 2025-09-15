/*
 * @Author: linqibin
 * @Date: 2023-05-15 18:18:54
 * @LastEditors: liuyue
 * @LastEditTime: 2024-07-09 17:45:22
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import ModelSelect from '@/components/select/model'
import { Form, Input, Button } from 'antd'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
  onReset?: () => void
}
const SearchForm: React.FC<IP> = ({ onSearch, onReset }) => {
  const { t } = useTranslation('engine')
  const [form] = Form.useForm()

  //   重置
  const handleReset = () => {
    onSearch?.({})
    onReset?.()
  }
  const handleSearch = () => {
    onSearch?.({
      ...form.getFieldsValue(),
    })
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="searchKey">
        <Input
          placeholder={t('$请输入告警配置名称$')}
          style={{
            width: 200,
          }}
        />
      </Form.Item>
      <Form.Item name="productKey">
        <ModelSelect width={200} />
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
