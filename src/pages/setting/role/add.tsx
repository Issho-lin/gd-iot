import { useEffect, useState } from 'react'
import { Modal } from '@components'
import type { FormInstance } from 'antd'
import { Form, Input, TreeSelect } from 'antd'
import { RoleApi } from '@/api/setting'
import { buildOrgTree, buildMenuTree } from '@/utils/tree'
import { useMutation, useQuery } from '@tanstack/react-query'
import AuthOrgTree from './org'
import AuthMenuTree from './menu'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  roleId?: number
  orgIds?: number[]
  onFinish?: (value: any) => void
  confirmLoading?: boolean
}
const reconcile = (data: any, list: any[], key: string) => {
  if (!Array.isArray(data) || !data.length) {
    return
  }
  for (let i = 0; i < data.length; i++) {
    const item = data[i]
    if (item.checked) {
      if (key === 'org') {
        list.push({
          label: item[`${key}Name`],
          value: item[`${key}Id`],
        })
      } else {
        list.push(item[`${key}Id`])
      }
    }
    reconcile(item.children, list, key)
  }
}
const AddModal: React.FC<IP> = ({ visible, onCancel, form, roleId, onFinish, confirmLoading }) => {
  const { t } = useTranslation('setting')
  // 获取授权机构菜单
  const { data: roleAuthRes } = useQuery(['roleAuthRes', roleId], async () => {
    const res = await RoleApi.getRoleAuthRes({
      roleId,
    })
    const { data } = res
    if (!data) {
      return {
        authOrg: [],
        authRes: [],
        organIds: [],
        resIds: [],
      }
    }
    const organIds: any[] = []
    const resIds: any[] = []
    if (roleId) {
      reconcile(data.authOrg, organIds, 'org')
      reconcile(data.authRes, resIds, 'res')
    }
    return {
      authOrg: buildOrgTree(data.authOrg),
      authRes: buildMenuTree(data.authRes),
      organIds,
      resIds,
    }
  })

  //   获取授权项目
  const { data: authProj, mutate } = useMutation(['authProj'], async (param: any) => {
    if (!param.orgIds?.length) {
      return {
        projectIds: [],
        list: [],
      }
    }
    const res = await RoleApi.getRoleAuthProject({
      ...param,
      orgIds: param.orgIds?.join(','),
    })
    const { data } = res
    if (!data) {
      return {
        projectIds: [],
        list: [],
      }
    }
    const projectIds: any[] = []
    if (param.roleId) {
      data.authProj?.forEach((item) => {
        if (item.checked) {
          projectIds.push(item.projectId)
        }
      })
    }
    return {
      projectIds,
      list: data.authProj?.map((item) => ({
        key: item.projectId,
        title: item.projectName,
        value: item.projectId,
      })),
    }
  })
  //   菜单选择
  const [checkedRes, setCheckedRes] = useState<any>([])
  //   授权菜单默认值
  useEffect(() => {
    setCheckedRes(roleAuthRes?.resIds ?? [])
    form.setFieldsValue({
      resIds: roleAuthRes?.resIds ?? [],
    })
  }, [form, roleAuthRes?.resIds])
  //   授权机构默认值
  useEffect(() => {
    form.setFieldsValue({
      organIds: roleAuthRes?.organIds ?? [],
    })
  }, [form, roleAuthRes?.organIds])
  //   授权项目默认值
  useEffect(() => {
    form.setFieldsValue({
      projectIds: authProj?.projectIds ?? [],
    })
  }, [authProj?.projectIds, form])

  //   选择机构
  const onChangeOrg = (keys: any[]) => {
    mutate({
      roleId,
      orgIds: keys?.map((item: any) => item.value),
    })
  }
  //   授权弹窗默认值
  useEffect(() => {
    if (visible && roleId && !!roleAuthRes?.organIds?.length) {
      mutate({
        roleId,
        orgIds: roleAuthRes.organIds.map((item) => item.value),
      })
    }
  }, [mutate, roleAuthRes?.organIds, roleId, visible])
  return (
    <Modal
      title={roleId ? t('$角色授权$') : t('$新增角色$')}
      open={visible}
      onCancel={onCancel}
      onOk={() => form.submit()}
      width={800}
      confirmLoading={confirmLoading}
    >
      <Form
        form={form}
        labelCol={{
          span: 6,
        }}
        wrapperCol={{
          span: 16,
        }}
        onFinish={onFinish}
      >
        <Form.Item
          label={t('$角色名称$')}
          name="roleName"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input placeholder={t('$请输入角色名称$')} />
        </Form.Item>
        <Form.Item
          label={t('$授权机构$')}
          name="organIds"
          rules={[
            {
              required: true,
              message: t('$请选择授权机构$'),
            },
          ]}
        >
          <AuthOrgTree
            treeData={roleAuthRes?.authOrg}
            placeholder={t('$请选择授权机构$')}
            onChange={onChangeOrg}
          />
        </Form.Item>
        <Form.Item label={t('$授权项目$')} name="projectIds">
          <TreeSelect treeData={authProj?.list} placeholder={t('$请选择授权项目$')} treeCheckable />
        </Form.Item>
        <Form.Item label={t('$授权菜单$')} name="resIds">
          <AuthMenuTree
            treeData={roleAuthRes?.authRes}
            checkedKeys={checkedRes}
            onCheck={setCheckedRes}
          />
        </Form.Item>
        <Form.Item label={t('$备注$')} name="remarks">
          <Input.TextArea rows={4} placeholder={t('$请输入备注$')} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default AddModal
