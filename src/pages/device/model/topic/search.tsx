/*
 * @Author:  liuyue
 * @Date:  2023-08-16 14:18:15
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-16 14:18:15
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Form, Button, Input } from 'antd'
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
      <Form.Item name="topic">
        <Input
          placeholder={t('$请输入topic$')}
          style={{
            width: 200,
          }}
          maxLength={64}
        />
      </Form.Item>
      <Form.Item name="identify">
        <Input
          placeholder={t('$请输入事件，服务标识符$')}
          style={{
            width: 200,
          }}
          maxLength={64}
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
