/*
 * @Author: linqibin
 * @Date: 2023-05-10 16:51:10
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-18 16:48:49
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Form, Input, Button } from 'antd'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
}
const SearchForm: React.FC<IP> = ({ onSearch }) => {
  const { t } = useTranslation('setting')
  const [form] = Form.useForm()
  const handleSearch = () => {
    onSearch?.({
      ...form.getFieldsValue(),
    })
  }
  //   重置
  const handleReset = () => {
    form.resetFields()
    onSearch?.({})
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="searchKey">
        <Input
          placeholder={t('$请输入项目名称/项目编码$')}
          style={{
            width: 200,
          }}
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
