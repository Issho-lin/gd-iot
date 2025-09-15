/*
 * @Author:  liuyue
 * @Date:  2023-07-25 10:25:40
 * @LastEditors: liuyue
 * @LastEditTime: 2024-07-09 17:47:26
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { ProjectByOrgApi } from '@/api/setting'
import ModelSelect from '@/components/select/model'
import { AlarmLevelOpt } from '@/constans/alarm'
import { useQuery } from '@tanstack/react-query'
import { Form, Input, Button, Select, DatePicker } from 'antd'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
interface IP {
  onSearch?: (values: any) => void
  activeKey: string
}
const SearchForm: React.FC<IP> = ({ onSearch, activeKey }) => {
  const { t } = useTranslation('monitoring')
  // 获取项目
  const queryParams = {
    pageNum: 1,
    pageSize: 1000,
    orgId: 1,
  }
  const { data: projectList } = useQuery(['projectList', queryParams], async () => {
    if (!queryParams.orgId) {
      return {
        records: [],
        total: 0,
      }
    }
    const res: any = await ProjectByOrgApi.getProjectPage(queryParams)
    return res.data?.records?.map((item: any) => ({
      label: item.projectName,
      value: item.projectCode,
    }))
  })
  const [form] = Form.useForm()
  const handleReset = () => {
    onSearch?.({})
  }
  useEffect(() => {
    form.resetFields()
    onSearch?.({})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey])
  const handleSearch = () => {
    onSearch?.({
      ...form.getFieldsValue(),
      time: undefined,
      startTime: form.getFieldValue('time')
        ? form.getFieldValue('time')?.[0]?.format('YYYY-MM-DD HH:mm:ss')
        : undefined,
      endTime: form.getFieldValue('time')
        ? form.getFieldValue('time')?.[1]?.format('YYYY-MM-DD HH:mm:ss')
        : undefined,
    })
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="projectCode">
        <Select
          options={projectList}
          placeholder={t('$请选择项目$')}
          style={{
            width: 140,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
      <Form.Item name="productKey">
        <ModelSelect width={140} />
      </Form.Item>
      <Form.Item name="alarmLevel">
        <Select
          options={AlarmLevelOpt}
          placeholder={t('$请选择告警等级$')}
          style={{
            width: 140,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
      <Form.Item name="searchKey">
        <Input
          placeholder={t('$请输入设备名称/设备ID/系统ID$')}
          style={{
            width: 250,
          }}
          maxLength={64}
        />
      </Form.Item>
      <Form.Item name="alarmContent">
        <Input
          placeholder={t('$请输入告警详情$')}
          style={{
            width: 160,
          }}
          maxLength={64}
        />
      </Form.Item>
      <Form.Item name="time">
        <DatePicker.RangePicker
          showTime
          placeholder={[t('$请选择开始时间$'), t('$请选择结束时间$')]}
          style={{
            width: 340,
          }}
          allowClear={false}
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
