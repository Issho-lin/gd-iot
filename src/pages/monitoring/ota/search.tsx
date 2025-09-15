/*
 * @Author:  liuyue
 * @Date:  2023-07-25 10:25:40
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-12 15:54:51
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import ModelSelect from '@/components/select/model'
import { Form, Input, Button } from 'antd'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
}
const SearchForm: React.FC<IP> = ({ onSearch }) => {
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
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="name">
        <Input
          placeholder={t('$请输入升级包名称$')}
          style={{
            width: 200,
          }}
          maxLength={30}
        />
      </Form.Item>
      <Form.Item name="productKey">
        <ModelSelect width={195} />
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
