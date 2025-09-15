/*
 * @Author:  liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 10:21:27
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Form, Input, Button, Select } from 'antd'
import { ProductNodeTypeOpt } from '@/constans/product'
import useProject from '@/hooks/useProject'
import { useEffect } from 'react'
import ModelSelect from '@/components/select/model'
import { useTranslation } from 'react-i18next'
import { DeviceStatusOpt } from '@/constans/device'
interface IP {
  onSearch?: (values: any) => void
  didFromUrl?: string | null
  tagOption?: any[]
}
const SearchForm: React.FC<IP> = ({ onSearch, didFromUrl, tagOption }) => {
  const { t } = useTranslation('device')
  //获取屏幕宽度
  const width = document.body.clientWidth
  const [form] = Form.useForm()
  const { data: projectList } = useProject(['projectList'])
  const handleReset = () => {
    onSearch?.({})
  }
  useEffect(() => {
    form.setFieldsValue({
      ...form.getFieldsValue(),
      queryParam: didFromUrl,
    })
  }, [didFromUrl, form])
  const handleSearch = () => {
    onSearch?.({
      ...form.getFieldsValue(),
    })
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="projectCode">
        <Select
          placeholder={t('$请选择项目$')}
          fieldNames={{
            value: 'extra',
          }}
          options={projectList}
          style={{
            width: 180,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
      <Form.Item name="queryParam">
        <Input
          placeholder={t('$请输入设备名称/ID/系统ID$')}
          style={{
            width: 270,
          }}
          maxLength={30}
        />
      </Form.Item>
      <Form.Item name="nodeType">
        <Select
          options={ProductNodeTypeOpt}
          placeholder={t('$请选择设备类型$')}
          style={{
            width: 200,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
      <Form.Item name="productKey">
        <ModelSelect width={180} />
      </Form.Item>
      <Form.Item name="onlineStatus">
        <Select
          options={DeviceStatusOpt}
          placeholder={t('$请选择设备状态$')}
          style={{
            width: 210,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
      <Form.Item name="tagIds">
        <Select
          options={tagOption}
          placeholder={t('$请选择设备标签$')}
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
