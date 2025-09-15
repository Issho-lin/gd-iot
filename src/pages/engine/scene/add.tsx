/*
 * @Author: linqibin
 * @Date: 2023-05-16 08:36:08
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-09 15:45:17
 * @Description: 新增/编辑场景联动规则
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import LayoutWithTop from '@/layouts/withTop'
import { Button, Title } from '@components'
import type { FormInstance } from 'antd'
import { message } from 'antd'
import { Space } from 'antd'
import { Form, Input } from 'antd'
import { useProduct } from '@hooks'
import Trigger from './trigger'
import Condition from './condition'
import Action from './action'
import { TriggerValidator, ConditionValiator, ActionValidator } from './validator'
import styles from './add.module.less'
import { useContext } from 'react'
import { Context } from './context'
import { RegExps } from '@/utils/regexp'
import { ActiveStatus } from '@/constans/status'
import { ActionType, ConditionType, TriggerType } from '@/constans/engine'
import useProject from '@/hooks/useProject'
import { useTranslation } from 'react-i18next'
interface IP {
  form: FormInstance
  onSubmit: (value: any) => void
  onCancel?: () => void
  status?: `${ActiveStatus}`
  confirmLoading: boolean
  isView: boolean
}
const AddSceneRules: React.FC<IP> = ({
  form,
  onSubmit,
  onCancel,
  status,
  confirmLoading,
  isView,
}) => {
  const { t } = useTranslation('engine')
  const { ruleCode } = useContext(Context)
  const { data: productList } = useProduct(['productList'])
  // 项目列表
  const { data: projectList } = useProject(['projectList'])
  const onFinish = (value: any) => {
    const timeTriggers = value.triggers?.filter(
      (item: any) => item.trigger?.type === TriggerType.TIME_TRIGGER,
    )
    if (timeTriggers?.length > 1) {
      message.info(t('$一个场景规则只能配置一个定时触发器，请检查并更换其他触发器类型$'))
      return
    }
    const params = {
      ruleName: value.ruleName,
      ruleDesc: value.ruleDesc,
      triggers: value.triggers?.map((item: any) => item.trigger).filter((item: any) => item),
      actions: value.actions?.map((item: any) => item.action).filter((item: any) => item),
      conditions: value.conditions?.map((item: any) => item.condition).filter((item: any) => item),
    }
    onSubmit?.(params)
  }
  return (
    <LayoutWithTop
      top={
        <Title
          text={`${isView ? t('$查看$') : ruleCode ? t('$编辑$') : t('$新增$')}${t(
            '$场景联动规则$',
          )}`}
        >
          <Space>
            <Button onClick={onCancel}>{t('$取消$')}</Button>
            <Button
              type="primary"
              loading={confirmLoading}
              onClick={() => {
                if (status === ActiveStatus.ACTIVE) {
                  message.info(t('$当前场景规则正在运行中，无法进行编辑$'))
                  return
                }
                form.submit()
              }}
            >
              {t('$保存$')}
            </Button>
          </Space>
        </Title>
      }
    >
      <Form
        labelCol={{
          span: 5,
        }}
        form={form}
        wrapperCol={{
          span: 15,
        }}
        colon={false}
        onFinish={onFinish}
        disabled={isView}
      >
        <Form.Item
          label={t('$场景联动规则名称$')}
          name="ruleName"
          rules={[
            {
              required: true,
            },
            {
              pattern: RegExps.cnEnNum,
              message: t('$仅支持中英文、数字$'),
            },
          ]}
        >
          <Input placeholder={t('$请输入场景联动规则名称（仅支持中英文、数字）$')} maxLength={30} />
        </Form.Item>
        <Form.Item
          label={t('$说明$')}
          name="ruleDesc"
          rules={[
            {
              pattern: RegExps.cnEnNum,
              message: t('$仅支持中英文、数字$'),
            },
          ]}
        >
          <Input.TextArea
            placeholder={t('$请填写说明（仅支持中英文、数字）$')}
            rows={4}
            maxLength={100}
          />
        </Form.Item>
        <Form.List name="triggers" initialValue={[{}]}>
          {(fields, { add, remove }) => {
            return (
              <>
                {fields.map(({ key, name, ...rest }, index) => (
                  <Form.Item
                    key={key}
                    label={
                      <span
                        style={{
                          opacity: index > 0 ? 0 : 1,
                        }}
                      >
                        {t('$触发器$')}
                      </span>
                    }
                  >
                    <Form.Item
                      {...rest}
                      key={key}
                      name={[name, 'trigger']}
                      noStyle
                      rules={[
                        {
                          validator: TriggerValidator,
                        },
                      ]}
                      //initialValue={{ type: TriggerType.DEVICE_TRIGGER }}
                    >
                      <Trigger
                        productList={productList}
                        projectList={projectList}
                        isView={isView}
                      />
                    </Form.Item>
                    <Button className={styles.remove} type="link" onClick={() => remove(name)}>
                      {t('$删除$')}
                    </Button>
                  </Form.Item>
                ))}
                <Form.Item label={<span />} colon={false}>
                  <Button
                    type="dashed"
                    dashedPrimary
                    icon="add"
                    style={{
                      width: 195,
                    }}
                    onClick={() => add()}
                  >
                    {t('$新增触发器$')}
                  </Button>
                </Form.Item>
              </>
            )
          }}
        </Form.List>
        <Form.List name="conditions" initialValue={[{}]}>
          {(fields, { add, remove }) => {
            return (
              <>
                {fields.map(({ key, name, ...rest }, index) => (
                  <Form.Item
                    key={key}
                    label={
                      <span
                        style={{
                          opacity: index > 0 ? 0 : 1,
                        }}
                      >
                        {t('$执行条件$')}
                      </span>
                    }
                  >
                    <Form.Item
                      {...rest}
                      key={key}
                      name={[name, 'condition']}
                      noStyle
                      rules={[
                        {
                          validator: ConditionValiator,
                        },
                      ]}
                      //initialValue={{ type: ConditionType.DEVICE_PROPERTY }}
                    >
                      <Condition
                        productList={productList}
                        projectList={projectList}
                        isView={isView}
                      />
                    </Form.Item>
                    <Button className={styles.remove} type="link" onClick={() => remove(name)}>
                      {t('$删除$')}
                    </Button>
                  </Form.Item>
                ))}
                <Form.Item label={<span />} colon={false}>
                  <Button
                    type="dashed"
                    dashedPrimary
                    icon="add"
                    style={{
                      width: 195,
                    }}
                    onClick={() => add()}
                  >
                    {t('$新增执行条件$')}
                  </Button>
                </Form.Item>
              </>
            )
          }}
        </Form.List>
        <Form.List name="actions" initialValue={[{}]}>
          {(fields, { add, remove }) => {
            return (
              <>
                {fields.map(({ key, name, ...rest }, index) => (
                  <Form.Item
                    key={key}
                    required={index === 0}
                    label={
                      <span
                        style={{
                          opacity: index > 0 ? 0 : 1,
                        }}
                      >
                        {t('$执行动作$')}
                      </span>
                    }
                  >
                    <Form.Item
                      {...rest}
                      key={key}
                      name={[name, 'action']}
                      noStyle
                      rules={[
                        {
                          validator: ActionValidator,
                        },
                      ]}
                      // initialValue={{ type: ActionType.DEVICE_ACTION }}
                    >
                      <Action productList={productList} projectList={projectList} />
                    </Form.Item>
                    {fields.length > 1 && (
                      <Button className={styles.remove} type="link" onClick={() => remove(name)}>
                        {t('$删除$')}
                      </Button>
                    )}
                  </Form.Item>
                ))}
                <Form.Item label={<span />} colon={false}>
                  <Button
                    type="dashed"
                    dashedPrimary
                    icon="add"
                    style={{
                      width: 195,
                    }}
                    onClick={() => add()}
                  >
                    {t('$新增执行动作$')}
                  </Button>
                </Form.Item>
              </>
            )
          }}
        </Form.List>
      </Form>
    </LayoutWithTop>
  )
}
export default AddSceneRules
