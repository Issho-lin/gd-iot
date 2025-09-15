/*
 * @Author:  liuyue
 * @Date:  2023-07-25 10:25:40
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-07 09:44:20
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { TagTypeOpt } from '@/constans/tag'
import { Form, Input, Button, Select } from 'antd'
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
      <Form.Item name="tagName">
        <Input
          placeholder={t('$请输入标签名称$')}
          style={{
            width: 200,
          }}
          maxLength={30}
        />
      </Form.Item>
      <Form.Item name="tagType">
        <Select
          options={TagTypeOpt}
          placeholder={t('$请选择标签类型$')}
          style={{
            width: 195,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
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
