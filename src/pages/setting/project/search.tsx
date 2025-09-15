/*
 * @Author: linqibin
 * @Date: 2023-05-11 10:44:32
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-11 14:27:03
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Form, Input, Button, Select } from 'antd'
import { ProjectTypesOpt } from '@/constans/project'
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
      searchKey: v,
    })
  }
  // 项目类型切换
  const onChange = (v: number) => {
    onSearch?.({
      ...form.getFieldsValue(),
      roleId: v,
    })
  }
  // 重置
  const handleReset = () => {
    onSearch?.({})
    onReset?.()
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="projectType">
        <Select
          style={{
            width: 160,
          }}
          placeholder={t('$请选择项目类型$')}
          options={ProjectTypesOpt}
          onChange={onChange}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
      <Form.Item name="searchKey">
        <Input.Search
          placeholder={t('$输入项目编码、名称$')}
          style={{
            width: 200,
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
