/**
 * 解析 changelog 中的最新版本信息并返回对应的 markdown 文本
 * @param changelog markdown格式的更新日志
 * @param clickEventId 点击事件的ID，用于在 markdown 组件中绑定事件
 * @returns 最新版本的 markdown 文本
 */
export const parseLatestVersion = (changelog?: string, clickEventId?: string) => {
  if (!changelog) return ''
  // 使用正则表达式匹配版本标题
  const versionPattern = /^## (\d+\.\d+\.\d+\.\d+) - (\d{4}-\d{2}-\d{2})/

  // 按行分割
  const lines = changelog.split('\n')
  let result: string[] = []

  // 找到第一个版本标题
  const firstLine = lines[0]
  const match = firstLine.match(versionPattern)
  if (!match) {
    return ''
  }

  // 添加版本标题，并在后面添加更新记录链接（使用 data-event-id 来标识点击事件）
  result.push(
    `${firstLine} <span style="font-size: 16px"><a data-event-id="${
      clickEventId || ''
    }" style="cursor: pointer; text-decoration: underline; color: #0000ed">更新记录</a></span>`,
  )

  // 收集更新内容直到遇到下一个版本标题
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]
    // 如果遇到下一个版本标题，就停止
    if (versionPattern.test(line)) {
      break
    }
    // 添加该行内容
    result.push(line)
  }

  // 返回合并后的 markdown 文本
  return result.join('\n')
}
