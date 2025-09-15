/*
 * @Author: linqibin
 * @Date: 2023-05-08 16:35:33
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-18 16:51:18
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Form, Input, Button, Select } from 'antd'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
  rolesOpt?: Options[]
  onReset?: () => void
}
const SearchForm: React.FC<IP> = ({ onSearch, rolesOpt, onReset }) => {
  const { t } = useTranslation('setting')
  const [form] = Form.useForm()
  const handleSearch = () => {
    onSearch?.({
      ...form.getFieldsValue(),
    })
  }
  //   重置
  const handleReset = () => {
    onSearch?.({})
    onReset?.()
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="roleId">
        <Select
          placeholder={t('$请选择角色名称$')}
          style={{
            width: 160,
          }}
          options={rolesOpt}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
      <Form.Item name="searchKey">
        <Input
          placeholder={t('$请输入账号、姓名、电话$')}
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
