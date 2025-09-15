/*
 * @Author:  liuyue
 * @Date:  2023-07-25 10:25:40
 * @LastEditors: liuyue
 * @LastEditTime: 2024-10-25 15:29:55
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import ModelSelect from '@/components/select/model'
import { Form, Input, Button, Select } from 'antd'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
  activeKey: string
  productList?: any[]
  adapterTypeList?: any[]
}
const SearchForm: React.FC<IP> = ({ onSearch, activeKey, adapterTypeList }) => {
  const { t } = useTranslation('develop')
  const [form] = Form.useForm()
  const handleReset = () => {
    onSearch?.({})
  }
  const handleSearch = () => {
    onSearch?.({
      ...form.getFieldsValue(),
    })
  }
  useEffect(() => {
    form.resetFields()
    if (activeKey === 'device') {
      form.setFieldsValue({
        isAdapter: 1,
      })
      onSearch?.({
        isAdapter: 1,
      })
    } else {
      onSearch?.({})
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey])
  return (
    <Form layout="inline" form={form}>
      {activeKey === 'device' && (
        <Form.Item name="productKey">
          <ModelSelect width={195} />
        </Form.Item>
      )}

      <Form.Item name="adapterType">
        <Select
          options={adapterTypeList}
          placeholder={t('$请选择适配器类型$')}
          style={{
            width: 195,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
      <Form.Item name="keyword">
        <Input
          placeholder={
            activeKey === 'device' ? t('$请输入设备ID/系统ID$') : t('$产品名称或产品编码$')
          }
          style={{
            width: 200,
          }}
          maxLength={64}
        />
      </Form.Item>
      {activeKey === 'device' && (
        <Form.Item name="isAdapter">
          <Select
            options={[
              {
                label: t('$是$'),
                value: 1,
              },
              {
                label: t('$否$'),
                value: 0,
              },
            ]}
            placeholder={t('$是否包含适配器状态$')}
            style={{
              width: 195,
            }}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
      )}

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
