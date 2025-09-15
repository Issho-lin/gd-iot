/*
 * @Author:  liuyue
 * @Date:  2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-16 15:51:43
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Form, Button, Select, Input } from 'antd'
import { stateOptions } from './const'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
  productList?: any[]
  searchForm: any
}
const SearchForm: React.FC<IP> = ({ onSearch, searchForm }) => {
  const { t } = useTranslation('engine')
  const handleReset = () => {
    onSearch?.({})
  }
  const handleSearch = () => {
    onSearch?.({
      ...searchForm.getFieldsValue(),
    })
  }
  return (
    <Form layout="inline" form={searchForm}>
      <Form.Item name="dataCleanName">
        <Input placeholder={t('$请输入数据清洗规则名称$')} />
      </Form.Item>
      <Form.Item name="status">
        <Select
          options={stateOptions}
          placeholder={t('$请选择启用状态$')}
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
