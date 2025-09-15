/*
 * @Author:  liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-19 16:59:02
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { ProductStatusOpt } from '@/constans/product'
import { Form, Input, Button, Select, Cascader } from 'antd'
import { useEffect } from 'react'
import type { DefaultOptionType } from 'antd/es/select'
import { useQuery } from '@tanstack/react-query'
import { productType } from '@/api/device'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
  productKeys?: any
  tagOption?: any[]
}
const SearchForm: React.FC<IP> = ({ onSearch, productKeys, tagOption }) => {
  const { t } = useTranslation('device')
  const [form] = Form.useForm()

  // 标准分类
  const { data: sceneTree } = useQuery(['sceneTree'], async () => {
    const res: any = await productType.getSceneTypeTree()
    return res.data
      ?.map((item: any) => {
        return {
          value: item.sceneTypeId,
          label: item.sceneTypeName,
          children: item.children
            ?.map((j: { productTypeId: any; productTypeName: any }) => {
              return {
                value: j.productTypeId,
                label: j.productTypeName,
              }
            })
            ?.filter((i: { value: number }) => i?.value !== 122150438665540),
        }
      })
      ?.filter((i: { children: string | any[] }) => i?.children?.length !== 0)
  })
  const filter = (inputValue: string, path: DefaultOptionType[]) =>
    path.some(
      (option) => (option.label as string).toLowerCase().indexOf(inputValue.toLowerCase()) > -1,
    )
  const handleReset = () => {
    onSearch?.({})
  }
  useEffect(() => {
    form.setFieldsValue({
      ...form.getFieldsValue(),
      word: productKeys,
    })
  }, [productKeys, form])
  const handleSearch = () => {
    let ids = undefined
    if (form.getFieldValue('productTypeIds')?.length === 2) {
      ids = [form.getFieldValue('productTypeIds')?.[1]]
    }
    if (form.getFieldValue('productTypeIds')?.length === 1) {
      ids = sceneTree
        ?.filter(
          (item: { value: any }) => item.value === form.getFieldValue('productTypeIds')?.[0],
        )?.[0]
        ?.children?.map((j: { value: any }) => {
          return j.value
        })
    }
    onSearch?.({
      ...form.getFieldsValue(),
      productTypeIds: ids,
    })
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="productTypeIds">
        <Cascader
          options={sceneTree}
          placeholder={t('$请选择场景类型/产品分类$')}
          showSearch={{
            filter,
          }}
          allowClear={true}
          style={{
            width: 225,
          }}
          changeOnSelect
        />
      </Form.Item>
      <Form.Item name="word">
        <Input
          placeholder={t('$请输入产品名称/产品编码$')}
          style={{
            width: 230,
          }}
          maxLength={30}
        />
      </Form.Item>
      <Form.Item name="productStatus">
        <Select
          options={ProductStatusOpt}
          placeholder={t('$请选择发布状态$')}
          style={{
            width: 195,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
      <Form.Item name="tagId">
        <Select
          options={tagOption}
          placeholder={t('$请选择产品标签$')}
          style={{
            width: 160,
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
