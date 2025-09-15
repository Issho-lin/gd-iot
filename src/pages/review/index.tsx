/*
 * @Author: liuyue
 * @Date: 2024-05-09 09:25:38
 * @LastEditors: liuyue
 * @LastEditTime: 2024-07-10 14:53:47
 * @Description: jsonl解析工具
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Pagination, Upload, message } from 'antd'
import styles from './index.module.less'
import { useCallback, useMemo, useState } from 'react'
import { fileTojson } from '@/utils/file'
import { Button, Icon } from '@components'
import FullModal from './fullModal'
import EditModal from './editModal'

const Review: React.FC = () => {
  const [jsonData, setJsonData] = useState<any>([])

  const [isUpdataOk, setIsUpdataOk] = useState(false)
  const [fileName, setFileName] = useState<any>()

  const [index, setIndex] = useState(1)
  const [total, setTotal] = useState(0)

  const [visible, setVisible] = useState(false)
  const [editVisible, setEditVisible] = useState(false)

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  const onCancel = useCallback(() => {
    setVisible(false)
    setTitle('')
    setContent('')
  }, [])

  const onEditCancel = useCallback(() => {
    setEditVisible(false)
    setTitle('')
    setContent('')
  }, [])

  const onFull = useCallback((name: string, v: string) => {
    setVisible(true)
    setTitle(name)
    setContent(v)
  }, [])

  const onEdit = useCallback((name: string, v: string) => {
    setEditVisible(true)
    setTitle(name)
    setContent(v)
  }, [])

  const onEditFinish = useCallback(() => {
    onEditCancel()
  }, [onEditCancel])

  const beforeUpload = useCallback((file: any) => {
    //判断是否是jsonl文件
    const name = file.name
    const isJson = name?.split('.')[name?.split('.')?.length - 1] === 'jsonl'
    if (!isJson) {
      message.warning('请上传jsonl文件')
    }
    return isJson
  }, [])

  const handleCustomRequest = useCallback(async ({ file }) => {
    const contents = await fileTojson(file)
    setJsonData(contents)
    setTotal(contents?.length)
    setFileName(file?.name)
    setIsUpdataOk(true)
  }, [])

  const curretContent: any = useMemo(() => {
    return jsonData?.[index - 1]
  }, [index, jsonData])

  function jsonArrayToJsonl(jsonArray: any) {
    return jsonArray.map(JSON.stringify).join('\n') + '\n' // 最后一个元素后也添加换行符
  }

  const onExport = useCallback(() => {
    console.log(jsonData)
    const jsonl = jsonArrayToJsonl(jsonData)

    const blob = new Blob([jsonl], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [fileName, jsonData])

  return (
    <div className={styles.review}>
      <div className={styles.contain}>
        <div className={styles.header}>
          jsonl解析工具
          {!!jsonData && jsonData?.length !== 0 && (
            <Button type="primary" onClick={onExport}>
              导出
            </Button>
          )}
        </div>

        <div className={styles.all}>
          <Upload
            className="model-uploader"
            beforeUpload={beforeUpload}
            customRequest={handleCustomRequest}
            listType="picture-card"
            showUploadList={false}
          >
            {isUpdataOk ? (
              <span className={'content'}>
                <Icon size={16} name={'uploader-finish'} color={'#579CF9'} />
                &nbsp;{fileName}
              </span>
            ) : (
              <span className={'content'}>
                <Icon size={16} name={'upload1'} color={'#579CF9'} />
                &nbsp;点击上传
              </span>
            )}
          </Upload>

          {jsonData?.length !== 0 && (
            <div className={styles.main}>
              <div className={styles.content}>
                <div className={styles.item}>
                  <div className={styles.title}>文档内容:</div>
                  <div className={styles.input}>
                    {JSON.stringify(curretContent, null, 4) || '--'}
                  </div>
                  <div
                    className={styles.fullPage}
                    onClick={() =>
                      onFull('文档内容', JSON.stringify(curretContent, null, 4) || '--')
                    }
                  >
                    <Icon size={14} name={'fullPage'} color={'#579CF9'} />
                  </div>
                </div>
                <div className={styles.item}>
                  <div className={styles.title}>instruction:</div>
                  <div className={styles.input}>{curretContent?.instruction || '--'}</div>
                  <div
                    className={styles.fullPage}
                    onClick={() => onFull('instruction', curretContent?.instruction || '--')}
                  >
                    <Icon size={14} name={'fullPage'} color={'#579CF9'} />
                  </div>
                  <div
                    className={styles.edit}
                    onClick={() => onEdit('instruction', curretContent?.instruction || '--')}
                  >
                    <Icon size={14} name={'edit'} color={'#579CF9'} />
                  </div>
                </div>
                <div className={styles.item}>
                  <div className={styles.title}>input:</div>
                  <div className={styles.input}>{curretContent?.instance?.[0]?.input || '--'}</div>
                  <div
                    className={styles.fullPage}
                    onClick={() => onFull('input', curretContent?.instance?.[0]?.input || '--')}
                  >
                    <Icon size={14} name={'fullPage'} color={'#579CF9'} />
                  </div>
                  <div
                    className={styles.edit}
                    onClick={() => onEdit('input', curretContent?.instance?.[0]?.input || '--')}
                  >
                    <Icon size={14} name={'edit'} color={'#579CF9'} />
                  </div>
                </div>
                <div className={styles.item}>
                  <div className={styles.title}>output:</div>
                  <div className={styles.input}>{curretContent?.instance?.[0]?.output || '--'}</div>
                  <div
                    className={styles.fullPage}
                    onClick={() => onFull('output', curretContent?.instance?.[0]?.output || '--')}
                  >
                    <Icon size={14} name={'fullPage'} color={'#579CF9'} />
                  </div>
                  <div
                    className={styles.edit}
                    onClick={() => onEdit('output', curretContent?.instance?.[0]?.output || '--')}
                  >
                    <Icon size={14} name={'edit'} color={'#579CF9'} />
                  </div>
                </div>
              </div>
              <div className={styles.page}>
                <Pagination
                  defaultCurrent={1}
                  total={total}
                  pageSize={1}
                  current={index}
                  showSizeChanger={false}
                  showQuickJumper
                  onChange={(page) => {
                    setIndex(page)
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <FullModal visible={visible} onCancel={onCancel} title={title} content={content} />

      <EditModal
        visible={editVisible}
        onCancel={onEditCancel}
        title={title}
        content={content}
        onEditFinish={onEditFinish}
        curretContent={curretContent}
      />
    </div>
  )
}
export default Review
