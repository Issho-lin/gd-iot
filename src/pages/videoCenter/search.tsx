/*
 * @Author:  liuyue
 * @Date:  2023-07-25 10:25:40
 * @LastEditors: liuyue
 * @LastEditTime: 2024-10-08 16:01:07
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { Form, Input, Button, Select } from 'antd'
import { channelTypeOption, statusOption } from './const'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
}
const SearchForm: React.FC<IP> = ({ onSearch }) => {
  const { t } = useTranslation('videoCenter')
  const [form] = Form.useForm()
  const handleReset = () => {
    onSearch?.({})
  }
  const handleSearch = () => {
    onSearch?.({
      ...form.getFieldsValue(),
      channelType:
        form.getFieldValue('channelType') === -1 ? undefined : form.getFieldValue('channelType'),
      online: form.getFieldValue('online') === -1 ? undefined : form.getFieldValue('online'),
    })
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="query">
        <Input
          placeholder={t('$请输入关键字搜索$')}
          style={{
            width: 230,
          }}
          maxLength={64}
        />
      </Form.Item>
      <Form.Item name="channelType">
        <Select
          options={channelTypeOption}
          placeholder={t('$请选择通道类型$')}
          style={{
            width: 230,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
      <Form.Item name="online">
        <Select
          options={statusOption}
          placeholder={t('$请选择状态$')}
          style={{
            width: 200,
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
