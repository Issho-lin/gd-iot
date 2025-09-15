/*
 * @Author:  liuyue
 * @Date:  2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-21 15:38:41
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import ModelSelect from '@/components/select/model'
import { Form, Button, Select } from 'antd'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
  searchForm: any
  appOptions?: any[]
}
const SearchForm: React.FC<IP> = ({ onSearch, searchForm, appOptions }) => {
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
      <Form.Item name="productKey">
        <ModelSelect width={195} />
      </Form.Item>
      <Form.Item name="appKey">
        <Select
          options={appOptions}
          placeholder={t('$请选择第三方应用$')}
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
