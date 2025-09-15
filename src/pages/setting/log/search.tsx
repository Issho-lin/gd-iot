/*
 * @Author: linqibin
 * @Date: 2023-05-08 14:21:11
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-18 17:01:33
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Form, DatePicker, Input, Button } from 'antd'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
}
const SearchForm: React.FC<IP> = ({ onSearch }) => {
  const { t } = useTranslation('setting')
  const [form] = Form.useForm()
  const handleSearch = () => {
    const time = form.getFieldValue('time')
    const [startDt, endDt] =
      time?.map((item: dayjs.Dayjs) => dayjs(item).format('YYYY-MM-DD')) ?? []
    onSearch?.({
      ...form.getFieldsValue(),
      time: undefined,
      startDt,
      endDt,
    })
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="time">
        <DatePicker.RangePicker
          style={{
            width: 220,
          }}
        />
      </Form.Item>
      <Form.Item name="searchKey">
        <Input
          placeholder={t('$输入模块、操作人$')}
          style={{
            width: 180,
          }}
        />
      </Form.Item>
      <Form.Item>
        <Button type="primary" onClick={handleSearch}>
          {t('$搜索$')}
        </Button>
      </Form.Item>
      <Form.Item>
        <Button htmlType="reset" type="primary" onClick={() => onSearch?.({})}>
          {t('$重置$')}
        </Button>
      </Form.Item>
    </Form>
  )
}
export default SearchForm
