// 去重
export function arrUnique(arr: any[], key?: string) {
  if (key) {
    // 对象数组
    const map = new Map()
    arr?.forEach((item) => {
      map.set(item[key], item)
    })
    return [...map.values()]
  }
  // 普通数组
  return [...new Set(arr)]
}
