/*
 * @Author: linqibin
 * @Date: 2023-05-10 16:51:10
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-15 16:05:41
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Form, Input, Button } from 'antd'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
  onReset?: () => void
}
const SearchForm: React.FC<IP> = ({ onSearch, onReset }) => {
  const { t } = useTranslation('setting')
  const [form] = Form.useForm()
  // 输入框搜索
  const handleSearch = (v: string) => {
    onSearch?.({
      ...form.getFieldsValue(),
      resName: v,
    })
  }
  //   重置
  const handleReset = () => {
    onSearch?.({})
    onReset?.()
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="orgName">
        <Input.Search
          placeholder={t('$输入机构名称$')}
          style={{
            width: 240,
          }}
          onSearch={handleSearch}
        />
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
