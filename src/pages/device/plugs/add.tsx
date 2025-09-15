// /*
//  * @Author:liuyue
//  * @Date:   2023-10-23 10:36:50
//  * @LastEditors: liuyue
//  * @LastEditTime: 2023-10-25 09:22:16
//  * @Description:
//  *
//  * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
//  */
// import LayoutWithTop from '@/layouts/withTop'
// import { Button, Icon, Title } from '@components'
// import type { FormInstance } from 'antd'
// import { Input, Select, Space, Tooltip, message } from 'antd'
// import { Form } from 'antd'

// import styles from './add.module.less'
// import { useCallback, useContext, useEffect, useState } from 'react'
// import { Context } from './context'
// import Code from '@/components/code'
// import { PlugsApi } from '@/api/device'
// import dayjs from 'dayjs'
// import { code, typeOptions } from './const'

// interface IP {
//   form: FormInstance
//   onSubmit: (value: any) => void
//   onCancel?: () => void
//   isView: boolean
//   isAdd: boolean
//   productList?: any[]
//   updataPage?: () => void
// }

// const AddModal: React.FC<IP> = ({
//   form,
//   onSubmit,
//   onCancel,
//   isView,
//   isAdd,
//   productList,
//   updataPage,
// }) => {
//   const { id } = useContext(Context)

//   //脚本
//   const [saveScriptTs, setSaveScriptTs] = useState()
//   const [scriptCode, setScriptCode] = useState('')
//   const [scriptData, setScriptData] = useState('')

//   //更新脚本和保存日期
//   const updataScriptData = useCallback(async () => {
//     if (!id) return
//     const res: any = await PlugsApi.getPluginDetail({ id: id })
//     form.setFieldValue('pluginScript', res.data?.pluginScript)

//     setScriptCode(res.data?.pluginScript)
//     setScriptData(res.data?.pluginScript)
//     setSaveScriptTs(res.data?.lastSaveTs)
//   }, [form, id])

//   //调试
//   const [isDebugOk, setIsDebugOk] = useState(false)

//   const [type, setType] = useState('DECODE')
//   const [codeInput, setcodeInput] = useState('')

//   const isJSON = useCallback((str: any) => {
//     try {
//       const toObj = JSON.parse(str) // json字符串转对象
//       //判断条件 1. 排除null可能性 2. 确保数据是对象或数组
//       if (toObj && typeof toObj === 'object') {
//         return true
//       }
//     } catch {}
//     return false
//   }, [])

//   /* 判断是否为16进制 */
//   function checkhex(hexvalue: string) {
//     const reghex = /[A-Fa-f0-9]/g
//     if (reghex.test(hexvalue)) {
//       return true
//     } else {
//       return false
//     }
//   }

//   const onDebugPlugin = useCallback(async () => {
//     if (!id || !codeInput || !scriptData) return
//     if (type === 'ENCODE') {
//       //编码需为json字符串
//       const str = codeInput
//       if (!isJSON(str)) {
//         message.error('编码输入参数需为json格式字符串')
//         return
//       }
//     }

//     if (type === 'DECODE') {
//       //解码需为hex字符串
//       const str = codeInput
//       if (!checkhex(str)) {
//         message.error('解码输入参数需为hex字符串')
//         return
//       }
//     }

//     const param = {
//       id,
//       pluginScript: scriptData,
//       type,
//       encodeInput: type === 'ENCODE' ? codeInput : undefined,
//       decodeInput: type === 'DECODE' ? codeInput : undefined,
//     }

//     const res: any = await PlugsApi.debugTag(param)

//     if (res.code === 200) {
//       form.setFieldValue('resultInput', res.data)
//       setIsDebugOk(true)
//     } else {
//       form.setFieldValue('resultInput', '')
//       setIsDebugOk(false)
//     }
//   }, [codeInput, form, id, isJSON, scriptData, type])

//   //部署
//   const onDeployPlugin = useCallback(async () => {
//     if (!isDebugOk || !id || !codeInput || !scriptData) return
//     const param = {
//       id,
//       pluginScript: scriptData,
//     }

//     const res: any = await PlugsApi.deployTag(param)

//     if (res.code === 200) {
//       updataScriptData()
//       updataPage?.()
//     }
//   }, [codeInput, id, isDebugOk, scriptData, updataPage, updataScriptData])

//   //默认值
//   useEffect(() => {
//     if (isAdd && !id) {
//       form.setFieldValue('pluginScript', code)
//       setScriptCode(code)
//       setScriptData(code)
//     } else {
//       updataScriptData()
//     }
//   }, [form, id, isAdd, updataScriptData])

//   useEffect(() => {
//     form.setFieldValue('type', 'DECODE')
//     setType('DECODE')
//   }, [form])

//   //保存脚本
//   const onFinish = (value: any) => {
//     console.log(value)

//     const params = {
//       pluginScript: value?.pluginScript,
//       productKey: value?.productKey,
//       id,
//     }
//     onSubmit?.(params)
//   }

//   return (
//     <LayoutWithTop
//       style={{ padding: '20px 10%' }}
//       top={
//         <Title text={`${isView ? '查看' : !isAdd ? '编辑' : '新增'}插件`}>
//           <Space>
//             <Button onClick={onCancel}>关闭</Button>
//           </Space>
//         </Title>
//       }
//     >
//       <Form
//         labelCol={{ span: 24 }}
//         form={form}
//         wrapperCol={{ span: 24 }}
//         colon={false}
//         onFinish={onFinish}
//         disabled={isView}
//         className={styles.plugsForm}
//         layout="vertical"
//       >
//         <div className={styles.left}>
//           <Form.Item
//             name="productKey"
//             label="产品"
//             rules={[{ required: true, message: '请选择产品' }]}
//           >
//             <Select
//               options={productList}
//               placeholder="请选择产品"
//               style={{ width: 160 }}
//               allowClear
//               showSearch
//               optionFilterProp="label"
//               disabled={!!id}
//             />
//           </Form.Item>

//           <Form.Item
//             name="pluginScript"
//             label={
//               <div>
//                 <span style={{ marginRight: '6px' }}>插件脚本</span>
//                 <Tooltip
//                   placement="right"
//                   title={
//                     '编解码插件用于二进制码流和Json结构体的转换或Json之间的转换，以实现设备数据解析'
//                   }
//                   color={'#fff'}
//                 >
//                   <div style={{ display: 'inline-block', cursor: 'pointer' }}>
//                     <Icon size={16} name={'wenhao'} color={'#5A5A68'} />
//                   </div>
//                 </Tooltip>
//               </div>
//             }
//             rules={[{ required: true, message: '请输入插件脚本' }]}
//           >
//             <Code
//               isView={isView}
//               code={scriptCode}
//               onChange={(v) => {
//                 setScriptData(v)
//                 form.setFieldValue('pluginScript', v)
//               }}
//             />
//           </Form.Item>

//           <div className={styles.script}>
//             <div className={styles.date}>
//               {saveScriptTs && (
//                 <span>最近保存时间：{dayjs(saveScriptTs).format('YYYY-MM-DD HH:mm:ss')}</span>
//               )}
//             </div>

//             <Button
//               type="primary"
//               icon="save"
//               onClick={() => {
//                 form.submit()
//               }}
//             >
//               保存
//             </Button>
//           </div>
//         </div>
//         <div className={styles.right}>
//           <Form.Item
//             name="type"
//             label="模拟调试"
//             rules={[{ required: true, message: '请选择模拟调试' }]}
//           >
//             <Select
//               options={typeOptions}
//               placeholder="请选择模拟调试"
//               style={{ width: 160 }}
//               showSearch
//               optionFilterProp="label"
//               value={type}
//               onChange={(v) => {
//                 setType(v)
//                 setcodeInput('')
//                 form.setFieldValue('codeInput', '')
//                 form.setFieldValue('resultInput', '')
//                 setIsDebugOk(false)
//               }}
//             />
//           </Form.Item>
//           <Form.Item name="codeInput" rules={[{ required: false }]}>
//             <Input.TextArea
//               placeholder={
//                 type === 'ENCODE'
//                   ? '输入json字符串'
//                   : '输入HEX字符，如二进制[0x00,0x50,0x00,0x5a]对应的模拟输入数据为0050005a'
//               }
//               rows={16}
//               disabled={isView}
//               value={codeInput}
//               onChange={(e) => {
//                 setcodeInput(e?.target?.value)
//                 form.setFieldValue('resultInput', '')
//                 setIsDebugOk(false)
//               }}
//             />
//           </Form.Item>
//           <Form.Item name="resultInput" label="调试结果" rules={[{ required: false }]}>
//             <Input.TextArea placeholder="调试结果" rows={16} disabled={isView} readOnly />
//           </Form.Item>
//           <div className={styles.btns}>
//             <Tooltip
//               placement="top"
//               title={
//                 isView
//                   ? null
//                   : !id
//                   ? '请先保存插件脚本'
//                   : !codeInput || !scriptData
//                   ? '请先输入插件脚本、模拟数据，选择模拟调试后再执行'
//                   : null
//               }
//               color={'#579cf9'}
//             >
//               <div className={!id || !codeInput || !scriptData ? styles.disabled : styles.nomal}>
//                 <Button type="primary" onClick={onDebugPlugin} icon="debug">
//                   调试
//                 </Button>
//               </div>
//             </Tooltip>

//             <Tooltip
//               placement="top"
//               title={
//                 isView
//                   ? null
//                   : !scriptData
//                   ? '请先输入插件脚本'
//                   : !isDebugOk || !id || !codeInput
//                   ? '脚本调试成功后才可以部署到平台'
//                   : null
//               }
//               color={'#579cf9'}
//             >
//               <div
//                 className={
//                   !isDebugOk || !id || !codeInput || !scriptData ? styles.disabled : styles.nomal
//                 }
//               >
//                 <Button type="primary" onClick={onDeployPlugin} icon="deploy">
//                   部署
//                 </Button>
//               </div>
//             </Tooltip>
//           </div>
//         </div>
//       </Form>
//     </LayoutWithTop>
//   )
// }
// export default AddModal
